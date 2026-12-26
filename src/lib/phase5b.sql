-- Phase 5B. Apply once after schema.sql in the isolated project.
BEGIN;
ALTER TABLE public.technician_profiles
  ADD COLUMN reviewed_by uuid REFERENCES public.profiles(id),
  ADD COLUMN reviewed_at timestamptz,
  ADD COLUMN review_note text,
  ADD COLUMN reviewed_name text,
  ADD COLUMN reviewed_phone text,
  ADD COLUMN public_specialty text,
  ADD COLUMN revision integer NOT NULL DEFAULT 0;
ALTER TABLE public.bookings
  ADD COLUMN accepted_at timestamptz,
  ADD COLUMN finished_at timestamptz,
  ADD COLUMN collected_at timestamptz,
  ADD COLUMN confirmed_at timestamptz,
  ADD COLUMN cash_receipt jsonb,
  ADD CONSTRAINT receipt_on_confirmation CHECK ((cash_receipt IS NULL) = (confirmed_at IS NULL)),
  ADD COLUMN revision integer NOT NULL DEFAULT 0,
  ADD CONSTRAINT visit_order CHECK (
    (accepted_at IS NULL OR technician_id IS NOT NULL) AND
    (finished_at IS NULL OR accepted_at IS NOT NULL) AND
    (collected_at IS NULL OR finished_at IS NOT NULL) AND
    (confirmed_at IS NULL OR (collected_at IS NOT NULL AND status='completed')));
ALTER TABLE public.payments ALTER COLUMN payment_method SET DEFAULT 'cash',
  ADD CONSTRAINT cash_only CHECK (payment_method='cash') NOT VALID;
CREATE UNIQUE INDEX one_cash_repair ON public.payments(booking_id)
  WHERE payment_type='repair' AND payment_method='cash' AND payment_status IN ('pending','completed');
CREATE UNIQUE INDEX one_active_case ON public.complaints(booking_id) WHERE status IN ('open','in_progress');
CREATE INDEX visit_events ON public.booking_status_history(booking_id,created_at);

-- Registration metadata is untrusted. Approval and availability are never copied from it.
CREATE FUNCTION public.technician_application() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE m jsonb := NEW.raw_user_meta_data;
BEGIN
  IF m->>'role'='technician' THEN
    UPDATE public.technician_profiles SET
      experience_years = CASE WHEN m->>'experience_years' ~ '^[0-9]{1,2}$' THEN (m->>'experience_years')::int ELSE 1 END,
      service_radius_km = CASE WHEN m->>'service_radius_km' ~ '^[1-9][0-9]{0,2}$' THEN (m->>'service_radius_km')::int ELSE 15 END,
      bio = left(trim(m->>'bio'),1500)
    WHERE user_id=NEW.id;
  END IF;
  RETURN NEW;
END $$;
-- Triggers of the same kind run alphabetically, after on_auth_user_created.
CREATE TRIGGER save_technician_application AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.technician_application();

CREATE FUNCTION public.team_action(person uuid, expected integer, operation text, note text DEFAULT '',
  verified boolean DEFAULT false, review jsonb DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  actor uuid := auth.uid();
  who public.user_role;
  t public.technician_profiles;
  applicant public.profiles;
BEGIN
  SELECT role INTO who FROM public.profiles WHERE id=actor AND is_active FOR SHARE;
  IF who IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  SELECT * INTO t FROM public.technician_profiles WHERE id=person FOR UPDATE;
  IF NOT FOUND OR t.revision IS DISTINCT FROM expected THEN RAISE EXCEPTION 'Refresh team'; END IF;
  IF who='technician' AND t.user_id=actor AND t.approval_status='approved'
    AND operation IN ('available','offline') THEN
    UPDATE public.technician_profiles SET is_online=operation='available',
      revision=revision+1, updated_at=now() WHERE id=person;
  ELSIF who='admin' AND actor<>t.user_id AND length(trim(note)) BETWEEN 3 AND 500 AND (
    (operation IN ('approve','reject') AND t.approval_status IN ('pending','suspended','rejected')) OR
    (operation IN ('suspend','recheck') AND t.approval_status='approved')) THEN
    -- Publish only the identity and short specialty the administrator actually reviewed.
    IF operation IN ('approve','recheck') THEN
      SELECT * INTO applicant FROM public.profiles
        WHERE id=t.user_id AND is_active AND role='technician' FOR SHARE;
      IF NOT FOUND OR verified IS NOT TRUE OR review->>'name' IS DISTINCT FROM applicant.full_name
        OR review->>'phone' IS DISTINCT FROM applicant.phone
        OR coalesce(length(trim(review->>'specialty')),0) NOT BETWEEN 2 AND 100
        THEN RAISE EXCEPTION 'Review unavailable'; END IF;
    END IF;
    IF operation='suspend' AND EXISTS (SELECT FROM public.bookings WHERE technician_id=person
      AND status NOT IN ('completed','cancelled')) THEN RAISE EXCEPTION 'Outstanding jobs'; END IF;
    UPDATE public.technician_profiles SET approval_status=(CASE WHEN operation IN ('approve','recheck') THEN 'approved'
      WHEN operation='reject' THEN 'rejected' ELSE 'suspended' END)::public.technician_approval_status,
      is_online=operation='recheck' AND is_online, reviewed_by=actor, reviewed_at=now(), review_note=trim(note),
      reviewed_name=applicant.full_name, reviewed_phone=applicant.phone,
      public_specialty=CASE WHEN operation IN ('approve','recheck') THEN trim(review->>'specialty') END,
      revision=revision+1, updated_at=now() WHERE id=person;
  ELSE RAISE EXCEPTION 'Review unavailable'; END IF;
END $$;

CREATE FUNCTION public.visit_action(visit uuid, expected integer, operation text, details jsonb DEFAULT '{}')
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  actor uuid := auth.uid();
  who public.user_role;
  b public.bookings;
  t public.technician_profiles;
  quote public.repair_estimates;
  customer boolean;
  worker boolean;
  event text;
  memo text := trim(details->>'note');
  line jsonb;
  qty integer;
  price numeric;
  total numeric := 0;
  reported numeric;
  active_case uuid;
BEGIN
  SELECT role INTO who FROM public.profiles WHERE id=actor AND is_active FOR SHARE;
  IF who IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  SELECT * INTO b FROM public.bookings WHERE id=visit FOR UPDATE;
  IF NOT FOUND OR b.revision IS DISTINCT FROM expected THEN RAISE EXCEPTION 'Refresh visit'; END IF;
  customer := who='customer' AND b.customer_id=actor;
  worker := who='technician' AND EXISTS (SELECT FROM public.technician_profiles
    WHERE user_id=actor AND id=b.technician_id AND approval_status='approved');
  IF NOT (customer OR worker OR who='admin') THEN RAISE EXCEPTION 'Visit unavailable'; END IF;

  SELECT * INTO quote FROM public.repair_estimates WHERE booking_id=visit;
  SELECT id INTO active_case FROM public.complaints WHERE booking_id=visit AND status IN ('open','in_progress');

  IF operation='dispute' AND (customer OR (worker AND b.accepted_at IS NOT NULL))
    AND active_case IS NULL AND length(memo) BETWEEN 3 AND 1500 THEN
    INSERT INTO public.complaints(booking_id,user_id,subject,description)
      VALUES(visit,actor,'Service dispute',memo);
    event := 'Dispute opened';
  ELSIF active_case IS NOT NULL THEN
    IF who='admin' AND operation='resolve' AND length(memo) BETWEEN 3 AND 1500 THEN
      UPDATE public.complaints SET status='resolved',resolution=memo,updated_at=now() WHERE id=active_case;
      event := 'Dispute resolved';
    ELSIF who='admin' AND operation='investigate' AND EXISTS
      (SELECT FROM public.complaints WHERE id=active_case AND status='open') THEN
      UPDATE public.complaints SET status='in_progress',updated_at=now() WHERE id=active_case;
      event := 'Dispute under review';
    ELSE RAISE EXCEPTION 'Dispute in progress'; END IF;
  ELSIF operation='assign' AND who='admin' AND b.status IN ('pending','finding_technician') THEN
    SELECT tp.* INTO t FROM public.technician_profiles tp JOIN public.profiles p ON p.id=tp.user_id
      WHERE tp.id=(details->>'technician')::uuid AND tp.approval_status='approved'
      AND tp.is_online AND p.is_active AND p.role='technician' FOR UPDATE OF tp;
    IF NOT FOUND THEN RAISE EXCEPTION 'Technician unavailable'; END IF;
    b.technician_id := t.id;
    b.accepted_at := NULL;
    b.status := 'technician_assigned';
    event := 'Assignment offered';
  ELSIF operation='accept' AND worker AND b.status='technician_assigned' AND b.accepted_at IS NULL THEN
    IF NOT EXISTS (SELECT FROM public.technician_profiles WHERE id=b.technician_id AND is_online FOR SHARE)
      THEN RAISE EXCEPTION 'Go online first'; END IF;
    b.accepted_at := now();
    event := 'Job accepted';
  ELSIF b.status='technician_assigned' AND b.accepted_at IS NULL AND
    ((operation='decline' AND worker) OR (operation='recall' AND who='admin')) THEN
    b.technician_id := NULL;
    b.status := 'finding_technician';
    event := CASE WHEN worker THEN 'Job declined' ELSE 'Assignment withdrawn' END;
  ELSIF operation='cancel' AND customer AND b.status IN ('pending','finding_technician','technician_assigned')
    AND b.accepted_at IS NULL THEN
    b.status := 'cancelled';
    b.cancelled_by := actor;
    event := 'Cancelled by customer';
  ELSIF worker AND b.accepted_at IS NOT NULL AND operation='depart' AND b.status='technician_assigned' THEN
    b.status := 'technician_on_way'; event := 'On the way';
  ELSIF worker AND operation='arrive' AND b.status='technician_on_way' THEN
    b.status := 'technician_arrived'; event := 'Technician arrived';
  ELSIF worker AND operation='inspect' AND b.status='technician_arrived' THEN
    b.status := 'inspection_started'; event := 'Inspection started';
  ELSIF worker AND operation='estimate' AND b.status='inspection_started' THEN
    IF coalesce(length(memo),0) NOT BETWEEN 1 AND 1500 OR
      jsonb_typeof(details->'items') IS DISTINCT FROM 'array' OR
      jsonb_array_length(details->'items') NOT BETWEEN 1 AND 30 THEN RAISE EXCEPTION 'Invalid estimate'; END IF;
    INSERT INTO public.repair_estimates(booking_id,technician_id,diagnosis)
      VALUES(visit,b.technician_id,memo)
      ON CONFLICT (booking_id) DO UPDATE SET diagnosis=excluded.diagnosis,status='pending',updated_at=now()
        WHERE public.repair_estimates.status='rejected'
      RETURNING * INTO quote;
    IF NOT FOUND THEN RAISE EXCEPTION 'Estimate already sent'; END IF;
    DELETE FROM public.estimate_items WHERE estimate_id=quote.id;
    total := b.inspection_fee;
    INSERT INTO public.estimate_items(estimate_id,item_type,description,quantity,unit_price,total_price)
      VALUES(quote.id,'labour','Inspection',1,b.inspection_fee,b.inspection_fee);
    FOR line IN SELECT value FROM jsonb_array_elements(details->'items') LOOP
      IF coalesce(line->>'quantity','') !~ '^[1-9][0-9]{0,3}$'
        OR coalesce(line->>'price','') !~ '^[0-9]{1,8}([.][0-9]{1,2})?$'
        OR coalesce(length(trim(line->>'description')),0) NOT BETWEEN 1 AND 200
        THEN RAISE EXCEPTION 'Invalid item'; END IF;
      qty := (line->>'quantity')::int;
      price := (line->>'price')::numeric;
      INSERT INTO public.estimate_items(estimate_id,item_type,description,quantity,unit_price,total_price)
        VALUES(quote.id,(line->>'kind')::public.item_type_enum,trim(line->>'description'),qty,price,qty*price);
      total := total + qty*price;
    END LOOP;
    IF total<=0 THEN RAISE EXCEPTION 'Invalid total'; END IF;
    UPDATE public.repair_estimates SET total_amount=total WHERE id=quote.id;
    b.status := 'estimate_submitted'; event := 'Estimate sent · ₹' || total;
  ELSIF customer AND b.status='estimate_submitted' AND quote.status='pending'
    AND operation IN ('approve','revise','reject') THEN
    IF operation='approve' THEN
      b.status := 'estimate_approved'; event := 'Estimate approved';
      UPDATE public.repair_estimates SET status='approved',updated_at=now() WHERE id=quote.id;
    ELSE
      UPDATE public.repair_estimates SET status='rejected',updated_at=now() WHERE id=quote.id;
      IF operation='reject' THEN
        b.status := 'cancelled'; b.cancelled_by := actor; event := 'Estimate rejected';
      ELSE b.status := 'inspection_started'; event := 'Revision requested'; END IF;
    END IF;
  ELSIF worker AND operation='start' AND b.status='estimate_approved' AND quote.status='approved' THEN
    b.status := 'repair_in_progress'; event := 'Repair started';
  ELSIF worker AND operation='finish' AND b.status='repair_in_progress' AND b.finished_at IS NULL THEN
    b.finished_at := now(); event := 'Repair finished';
  ELSIF b.status='repair_in_progress' AND b.finished_at IS NOT NULL AND quote.status='approved'
    AND ((worker AND operation='collect' AND b.collected_at IS NULL)
      OR (customer AND operation='confirm' AND b.collected_at IS NOT NULL AND b.confirmed_at IS NULL)) THEN
    IF coalesce(details->>'amount','') !~ '^[0-9]{1,8}([.][0-9]{1,2})?$' THEN RAISE EXCEPTION 'Invalid cash amount'; END IF;
    reported := (details->>'amount')::numeric;
    IF reported<>quote.total_amount THEN RAISE EXCEPTION 'Cash amount mismatch'; END IF;
    IF worker THEN
      INSERT INTO public.payments(booking_id,customer_id,amount,payment_type,payment_method,payment_status)
        VALUES(visit,b.customer_id,reported,'repair','cash','pending');
      b.collected_at := now(); event := 'Technician recorded cash';
    ELSE
      UPDATE public.payments SET payment_status='completed',updated_at=now()
        WHERE booking_id=visit AND customer_id=actor AND payment_type='repair' AND payment_method='cash'
          AND payment_status='pending' AND amount=reported;
      IF NOT FOUND THEN RAISE EXCEPTION 'Cash not recorded'; END IF;
      b.confirmed_at := now(); b.status := 'completed'; event := 'Customer confirmed cash and service';
      -- Save the exact receipt in the confirmation transaction. Only the booking's
      -- existing readers can see it. Later profile and catalogue edits must not rewrite it.
      SELECT jsonb_build_object(
        'ref',b.booking_ref,'confirmed',b.confirmed_at,'customer',c.full_name,
        'technician',coalesce(tp.reviewed_name,'Technician'),'service',s.name,'diagnosis',quote.diagnosis,'total',reported,
        'items',(SELECT jsonb_agg(jsonb_build_object('description',i.description,
          'quantity',i.quantity,'price',i.unit_price) ORDER BY i.created_at,i.id)
          FROM public.estimate_items i WHERE i.estimate_id=quote.id))
      INTO STRICT b.cash_receipt
      FROM public.profiles c
      JOIN public.technician_profiles tp ON tp.id=b.technician_id
      JOIN public.services s ON s.id=b.service_id
      WHERE c.id=b.customer_id;
    END IF;
  ELSE RAISE EXCEPTION 'Action unavailable'; END IF;

  UPDATE public.bookings SET status=b.status, technician_id=b.technician_id,accepted_at=b.accepted_at,
    cancelled_by=b.cancelled_by,finished_at=b.finished_at,collected_at=b.collected_at,confirmed_at=b.confirmed_at,
    cash_receipt=b.cash_receipt,revision=revision+1,updated_at=now() WHERE id=visit;
  INSERT INTO public.booking_status_history(booking_id,status,notes,created_by) VALUES(visit,b.status,event,actor);
END $$;

-- Only an active administrator can see other technicians' applications.
CREATE FUNCTION public.team_board() RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id',t.id,'revision',t.revision,'name',p.full_name,'email',p.email,'phone',p.phone,
    'experience',t.experience_years,'radius',t.service_radius_km,'bio',t.bio,'specialty',t.public_specialty,
    'status',t.approval_status,'online',t.is_online,'note',t.review_note,'reviewed',t.reviewed_at
  ) ORDER BY t.created_at DESC),'[]'::jsonb)
  FROM public.technician_profiles t JOIN public.profiles p ON p.id=t.user_id
  WHERE p.is_active AND p.role='technician' AND
    (p.id=auth.uid() OR public.current_profile_role()='admin')
$$;

-- Status, estimates and disputes inherit booking visibility. Only reveal contact
-- information to the assigned technician after acceptance, during the visit.
CREATE POLICY case_participants ON public.complaints FOR SELECT TO authenticated
  USING (booking_id IN (SELECT id FROM public.bookings));
CREATE FUNCTION public.visit_contact(visit uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT jsonb_build_object('customer',c.full_name,
    'technician',CASE WHEN b.customer_id=auth.uid() THEN approved.reviewed_name ELSE p.full_name END,
    'specialty',approved.public_specialty,
    'technicianPhone',CASE WHEN approved.reviewed_phone=p.phone THEN p.phone END,
    'city',a.city,'address',CASE WHEN b.accepted_at IS NOT NULL AND b.status NOT IN ('completed','cancelled')
    THEN concat_ws(', ',a.address_line1,a.address_line2,a.city,a.pincode) END,
    'phone',CASE WHEN b.accepted_at IS NOT NULL AND b.status NOT IN ('completed','cancelled')
    THEN c.phone END)
  FROM public.bookings b JOIN public.profiles c ON c.id=b.customer_id
  JOIN public.customer_addresses a ON a.id=b.address_id
  LEFT JOIN public.technician_profiles t ON t.id=b.technician_id LEFT JOIN public.profiles p ON p.id=t.user_id
  -- An offer is private. Re-evaluate ownership, acceptance and approval on every read,
  -- including direct RPC calls. A new phone number needs a fresh offline review.
  LEFT JOIN public.technician_profiles approved ON approved.id=b.technician_id
    AND b.customer_id=auth.uid() AND public.current_profile_role()='customer'
    AND b.accepted_at IS NOT NULL AND b.status NOT IN ('completed','cancelled')
    AND approved.approval_status='approved' AND approved.reviewed_at IS NOT NULL
    AND approved.reviewed_name IS NOT NULL AND p.is_active AND p.role='technician'
  WHERE b.id=visit AND (public.current_profile_role()='admin'
    OR (public.current_profile_role()='customer' AND b.customer_id=auth.uid())
    OR (public.current_profile_role()='technician' AND b.technician_id=public.current_technician_id()))
$$;

CREATE FUNCTION public.visit_board() RETURNS jsonb
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
  SELECT jsonb_build_object('team',public.team_board(),'visits',coalesce((
    SELECT jsonb_agg(jsonb_build_object(
      'id',b.id,'ref',b.booking_ref,'revision',b.revision,'status',b.status,'receipt',b.cash_receipt,
      'date',b.preferred_date,'slot',b.preferred_time_slot,'problem',b.problem_description,
      'accepted',b.accepted_at,'finished',b.finished_at,'collected',b.collected_at,'confirmed',b.confirmed_at,
      'service',s.name,'appliance',c.name,'slug',c.slug,'inspection',b.inspection_fee,'contact',public.visit_contact(b.id),
      'events',(SELECT jsonb_agg(jsonb_build_object('text',h.notes,'status',h.status,'at',h.created_at)
        ORDER BY h.created_at) FROM public.booking_status_history h WHERE h.booking_id=b.id),
      'estimate',(SELECT jsonb_build_object('status',e.status,'diagnosis',e.diagnosis,'total',e.total_amount,
        'items',(SELECT jsonb_agg(jsonb_build_object('description',i.description,'quantity',i.quantity,
          'price',i.unit_price,'kind',i.item_type) ORDER BY i.created_at,i.id)
          FROM public.estimate_items i WHERE i.estimate_id=e.id))
        FROM public.repair_estimates e WHERE e.booking_id=b.id),
      'cases',coalesce((SELECT jsonb_agg(jsonb_build_object('status',d.status,'text',d.description,
        'resolution',d.resolution) ORDER BY d.created_at DESC) FROM public.complaints d
        WHERE d.booking_id=b.id),'[]'::jsonb)
    ) ORDER BY (b.preferred_time_slot='Instant inspection' AND b.status IN
        ('pending','finding_technician','technician_assigned')) DESC, b.created_at DESC)
    FROM public.bookings b
    LEFT JOIN public.services s ON s.id=b.service_id
    LEFT JOIN public.appliance_categories c ON c.id=s.category_id
  ),'[]'::jsonb))
$$;

REVOKE ALL ON FUNCTION public.technician_application(),public.team_action(uuid,integer,text,text,boolean,jsonb),
  public.visit_action(uuid,integer,text,jsonb),public.team_board(),public.visit_contact(uuid),public.visit_board()
  FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.team_action(uuid,integer,text,text,boolean,jsonb),public.visit_action(uuid,integer,text,jsonb),
  public.team_board(),public.visit_contact(uuid),public.visit_board() TO authenticated;
COMMIT;
