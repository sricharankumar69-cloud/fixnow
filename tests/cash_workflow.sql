-- Disposable database only, after schema.sql and phase5b.sql.
BEGIN;
INSERT INTO auth.users (id,email,raw_user_meta_data) VALUES
 ('51000000-0000-4000-8000-000000000001','buyer@example.test','{}'),
 ('51000000-0000-4000-8000-000000000002','worker@example.test','{"role":"technician","full_name":"Test Tech","phone":"9000000000","bio":"AC service, private documents"}'),
 ('51000000-0000-4000-8000-000000000003','manager@example.test','{}'),
 ('51000000-0000-4000-8000-000000000004','other@example.test','{}');
UPDATE public.profiles SET role='admin' WHERE email='manager@example.test';
INSERT INTO public.appliance_categories(name,slug,icon) VALUES('Appliance','test-visit','test');
INSERT INTO public.services(category_id,name,slug,base_inspection_fee)
 SELECT id,'Repair','test-visit',199 FROM public.appliance_categories WHERE slug='test-visit';
INSERT INTO public.customer_addresses(customer_id,address_line1,city,state,pincode)
 SELECT id,'Test street','Bengaluru','Karnataka','560001' FROM public.profiles WHERE email='buyer@example.test';

SET LOCAL ROLE authenticated;
DO $$
DECLARE
  customer text := '51000000-0000-4000-8000-000000000001';
  worker text := '51000000-0000-4000-8000-000000000002';
  manager text := '51000000-0000-4000-8000-000000000003';
  other_user text := '51000000-0000-4000-8000-000000000004';
  tech uuid;
  job uuid := gen_random_uuid();
  saved jsonb;
  review jsonb := '{"name":"Test Tech","phone":"9000000000","specialty":"AC service"}';
  estimate jsonb := '{"note":"Replace part","items":[{"description":"Parts","quantity":2,"price":100.25,"kind":"spare_part"}]}';
BEGIN
  PERFORM set_config('request.jwt.claim.sub',customer,true);
  PERFORM public.request_booking(job,(SELECT id FROM public.services WHERE slug='test-visit'),
    (SELECT id FROM public.customer_addresses LIMIT 1),'Test',CURRENT_DATE+1,'14:00 - 15:00');
  ASSERT public.team_board()='[]';
  PERFORM set_config('request.jwt.claim.sub',worker,true);
  SELECT id INTO tech FROM public.technician_profiles;
  ASSERT NOT EXISTS(SELECT FROM public.bookings WHERE id=job);
  BEGIN
    PERFORM public.team_action(tech,0,'approve','Verified',true);
    ASSERT false;
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM='Review unavailable'; END;
  PERFORM set_config('request.jwt.claim.sub',manager,true);
  BEGIN
    PERFORM public.team_action(tech,0,'approve','Verified',false);
    ASSERT false;
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM='Review unavailable'; END;
  BEGIN
    PERFORM public.team_action(tech,0,'approve','Stale number',true,review || '{"phone":"9111111111"}');
    ASSERT false;
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM='Review unavailable'; END;
  PERFORM public.team_action(tech,0,'approve','Offline checks passed',true,review);
  BEGIN
    PERFORM public.visit_action(job,0,'assign',jsonb_build_object('technician',tech));
    ASSERT false;
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM='Technician unavailable'; END;
  PERFORM set_config('request.jwt.claim.sub',worker,true);
  PERFORM public.team_action(tech,1,'available');
  PERFORM set_config('request.jwt.claim.sub',manager,true);
  PERFORM public.visit_action(job,0,'assign',jsonb_build_object('technician',tech));
  PERFORM set_config('request.jwt.claim.sub',customer,true);
  ASSERT public.visit_contact(job)->>'technicianPhone' IS NULL;
  ASSERT public.visit_contact(job)->>'technician' IS NULL;
  ASSERT NOT EXISTS (SELECT FROM public.profiles WHERE id=worker::uuid);
  ASSERT NOT EXISTS (SELECT FROM public.technician_profiles WHERE id=tech);
  ASSERT NOT has_function_privilege('anon','public.visit_contact(uuid)','EXECUTE');
  PERFORM set_config('request.jwt.claim.sub',worker,true);
  ASSERT public.visit_contact(job)->>'address' IS NULL;
  PERFORM public.visit_action(job,1,'accept');
  ASSERT public.visit_contact(job)->>'technicianPhone' IS NULL;
  PERFORM set_config('request.jwt.claim.sub',customer,true);
  ASSERT public.visit_contact(job) @> '{"technician":"Test Tech","technicianPhone":"9000000000","specialty":"AC service"}';
  ASSERT public.visit_board()::text NOT LIKE '%private documents%';
  PERFORM set_config('request.jwt.claim.sub',worker,true);
  UPDATE public.profiles SET phone='9111111111',full_name='Edited' WHERE id=auth.uid();
  PERFORM set_config('request.jwt.claim.sub',customer,true);
  ASSERT public.visit_contact(job)->>'technicianPhone' IS NULL;
  ASSERT public.visit_contact(job)->>'technician'='Test Tech';
  PERFORM set_config('request.jwt.claim.sub',manager,true);
  PERFORM public.team_action(tech,2,'recheck','Checked again',true,
    '{"name":"Edited","phone":"9111111111","specialty":"AC service"}');
  PERFORM set_config('request.jwt.claim.sub',customer,true);
  ASSERT public.visit_contact(job)->>'technicianPhone'='9111111111';
  PERFORM set_config('request.jwt.claim.sub',worker,true);
  BEGIN
    PERFORM public.visit_action(job,1,'decline');
    ASSERT false;
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM='Refresh visit'; END;
  PERFORM public.visit_action(job,2,'depart');
  PERFORM public.visit_action(job,3,'arrive');
  PERFORM public.visit_action(job,4,'inspect');
  PERFORM public.visit_action(job,5,'estimate',estimate);
  ASSERT (SELECT total_amount FROM public.repair_estimates WHERE booking_id=job)=399.50;
  BEGIN
    PERFORM public.visit_action(job,6,'start');
    ASSERT false;
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM='Action unavailable'; END;
  PERFORM set_config('request.jwt.claim.sub',other_user,true);
  ASSERT public.visit_board()->'visits'='[]';
  ASSERT public.visit_contact(job) IS NULL;
  BEGIN
    PERFORM public.visit_action(job,6,'approve');
    ASSERT false;
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM='Visit unavailable'; END;
  PERFORM set_config('request.jwt.claim.sub',customer,true);
  PERFORM public.visit_action(job,6,'revise');
  PERFORM set_config('request.jwt.claim.sub',worker,true);
  PERFORM public.visit_action(job,7,'estimate',estimate);
  PERFORM set_config('request.jwt.claim.sub',customer,true);
  PERFORM public.visit_action(job,8,'reject');
  ASSERT (SELECT status FROM public.bookings WHERE id=job)='cancelled';
  ASSERT public.visit_contact(job)->>'technicianPhone' IS NULL;
  ASSERT public.visit_contact(job)->>'specialty' IS NULL;
  ASSERT NOT EXISTS (SELECT FROM public.payments WHERE booking_id=job);

  -- A second visit exercises a completed repair and both sides of the cash handoff.
  job := gen_random_uuid();
  PERFORM public.request_booking(job,(SELECT id FROM public.services WHERE slug='test-visit'),
    (SELECT id FROM public.customer_addresses LIMIT 1),'Test',CURRENT_DATE+1,'09:00 - 10:00');
  PERFORM set_config('request.jwt.claim.sub',manager,true);
  PERFORM public.visit_action(job,0,'assign',jsonb_build_object('technician',tech));
  PERFORM set_config('request.jwt.claim.sub',worker,true);
  PERFORM public.visit_action(job,1,'accept');
  PERFORM public.visit_action(job,2,'depart');
  PERFORM public.visit_action(job,3,'arrive');
  PERFORM public.visit_action(job,4,'inspect');
  PERFORM public.visit_action(job,5,'estimate',estimate);
  PERFORM set_config('request.jwt.claim.sub',customer,true);
  PERFORM public.visit_action(job,6,'approve');
  PERFORM set_config('request.jwt.claim.sub',worker,true);
  PERFORM public.visit_action(job,7,'start');
  PERFORM public.visit_action(job,8,'finish');
  BEGIN
    PERFORM public.visit_action(job,9,'collect','{"amount":598.50}');
    ASSERT false;
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM='Cash amount mismatch'; END;
  PERFORM public.visit_action(job,9,'collect','{"amount":399.50}');
  BEGIN
    PERFORM public.visit_action(job,10,'collect','{"amount":399.50}');
    ASSERT false;
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM='Action unavailable'; END;
  PERFORM set_config('request.jwt.claim.sub',customer,true);
  ASSERT (SELECT payment_status FROM public.payments WHERE booking_id=job)='pending';
  ASSERT (SELECT cash_receipt IS NULL FROM public.bookings WHERE id=job);
  PERFORM public.visit_action(job,10,'dispute','{"note":"Review the receipt"}');
  BEGIN
    PERFORM public.visit_action(job,11,'confirm','{"amount":399.50}');
    ASSERT false;
  EXCEPTION WHEN raise_exception THEN ASSERT SQLERRM='Dispute in progress'; END;
  PERFORM set_config('request.jwt.claim.sub',manager,true);
  PERFORM public.visit_action(job,11,'resolve','{"note":"Amount checked"}');
  PERFORM set_config('request.jwt.claim.sub',customer,true);
  PERFORM public.visit_action(job,12,'confirm','{"amount":399.50}');
  ASSERT (SELECT status FROM public.bookings WHERE id=job)='completed';
  ASSERT public.visit_contact(job)->>'technicianPhone' IS NULL;
  ASSERT public.visit_contact(job)->>'specialty' IS NULL;
  ASSERT (SELECT count(*) FROM public.payments WHERE booking_id=job AND payment_status='completed'
    AND payment_method='cash' AND amount=399.50)=1;
  SELECT cash_receipt INTO STRICT saved FROM public.bookings WHERE id=job;
  ASSERT (saved->>'total')::numeric = 399.50 AND jsonb_array_length(saved->'items') = 2;
  ASSERT NOT has_column_privilege('public.bookings','cash_receipt','UPDATE');
  UPDATE public.profiles SET full_name='Changed name' WHERE id=auth.uid();
  ASSERT (SELECT r->'receipt'=saved FROM jsonb_array_elements(public.visit_board()->'visits') r
    WHERE r->>'id'=job::text);
  PERFORM set_config('request.jwt.claim.sub',other_user,true);
  ASSERT NOT EXISTS (SELECT FROM public.bookings WHERE id=job);
  ASSERT NOT EXISTS (SELECT FROM jsonb_array_elements(public.visit_board()->'visits') r
    WHERE r->>'id'=job::text);
END $$;
ROLLBACK;
