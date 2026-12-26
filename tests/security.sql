-- Run after schema.sql in a disposable database with an auth.users fixture.
BEGIN;
INSERT INTO auth.users (id, email, raw_user_meta_data) VALUES
 ('10000000-0000-4000-8000-000000000001','a@example.test','{"role":"admin"}'),
 ('10000000-0000-4000-8000-000000000002','b@example.test','{}'),
 ('10000000-0000-4000-8000-000000000003','t@example.test','{"role":"technician"}');
INSERT INTO public.appliance_categories (name,slug,icon) VALUES ('Test','fixture','Test');
INSERT INTO public.services (id,category_id,name,slug,base_inspection_fee)
 SELECT '20000000-0000-4000-8000-000000000001',id,'Fixture','fixture',275 FROM public.appliance_categories WHERE slug='fixture';
INSERT INTO public.customer_addresses (id,customer_id,address_line1,city,state,pincode)
 VALUES ('30000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Fixture','Test','Test','000000');

SET LOCAL ROLE anon;
DO $$
BEGIN
  ASSERT NOT has_table_privilege('public.bookings','SELECT');
  ASSERT NOT has_function_privilege('public.request_booking(uuid,uuid,uuid,text,date,text)', 'EXECUTE');
  ASSERT (SELECT count(*) FROM public.services) = 1;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = '10000000-0000-4000-8000-000000000001';
DO $$
BEGIN
  ASSERT public.current_profile_role() = 'customer';
  ASSERT (SELECT count(*) FROM public.profiles) = 1;
  ASSERT NOT has_column_privilege('public.profiles','role','UPDATE');
  ASSERT NOT has_table_privilege('public.payments','INSERT');
  ASSERT NOT has_table_privilege('public.bookings','UPDATE');
  UPDATE public.profiles SET full_name = 'Test customer' WHERE id = auth.uid();
  ASSERT FOUND;
  BEGIN
    PERFORM public.request_booking(gen_random_uuid(),'20000000-0000-4000-8000-000000000001',
      '30000000-0000-4000-8000-000000000001','Fixture',CURRENT_DATE+1,'Unavailable slot');
    ASSERT false;
  EXCEPTION WHEN invalid_parameter_value THEN NULL;
  END;
  ASSERT NOT EXISTS (SELECT FROM public.bookings);
  FOR attempt IN 1..2 LOOP
    PERFORM public.request_booking('40000000-0000-4000-8000-000000000001',
      '20000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001',
      'Fixture',CURRENT_DATE + 1,'09:00 - 10:00');
  END LOOP;
  ASSERT (SELECT count(*) FROM public.booking_status_history) = 1;
  ASSERT (SELECT count(*) FROM public.bookings) = 1;
  ASSERT (SELECT inspection_fee FROM public.bookings) = 275;
  ASSERT (SELECT status FROM public.bookings) = 'finding_technician';
  -- A retried ID must never confirm a different visit or overwrite the original.
  BEGIN
    PERFORM public.request_booking('40000000-0000-4000-8000-000000000001',
      '20000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001',
      'Fixture',CURRENT_DATE + 1,'14:00 - 15:00');
    RAISE EXCEPTION 'Expected a booking conflict';
  EXCEPTION WHEN raise_exception THEN
    ASSERT SQLERRM = 'Booking request conflict';
  END;
  ASSERT (SELECT preferred_time_slot FROM public.bookings) = '09:00 - 10:00';
  ASSERT (SELECT count(*) FROM public.booking_status_history) = 1;
END $$;

SET LOCAL request.jwt.claim.sub = '10000000-0000-4000-8000-000000000002';
DO $$
BEGIN
  ASSERT NOT EXISTS (SELECT FROM public.bookings);
  ASSERT NOT EXISTS (SELECT FROM public.booking_status_history);
  ASSERT NOT EXISTS (SELECT FROM public.customer_addresses);
  BEGIN
    PERFORM public.request_booking(gen_random_uuid(),'20000000-0000-4000-8000-000000000001',
      '30000000-0000-4000-8000-000000000001','Fixture',CURRENT_DATE + 1,'09:00 - 10:00');
    RAISE EXCEPTION 'Expected ownership check';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;

RESET ROLE;
UPDATE public.profiles SET role = 'admin' WHERE id = auth.uid();
SET LOCAL ROLE authenticated;
DO $$ BEGIN ASSERT (SELECT count(*) FROM public.bookings) = 1; END $$;
RESET ROLE;
UPDATE public.bookings SET technician_id = (SELECT id FROM public.technician_profiles);
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = '10000000-0000-4000-8000-000000000003';
DO $$ BEGIN ASSERT NOT EXISTS (SELECT FROM public.bookings); END $$;
RESET ROLE;
UPDATE public.technician_profiles SET approval_status = 'approved';
SET LOCAL ROLE authenticated;
DO $$ BEGIN ASSERT (SELECT count(*) FROM public.bookings) = 1; END $$;
RESET ROLE;
UPDATE public.profiles SET is_active = false WHERE id = auth.uid();
SET LOCAL ROLE authenticated;
DO $$ BEGIN ASSERT NOT EXISTS (SELECT FROM public.bookings); END $$;
RESET ROLE;

INSERT INTO public.repair_estimates (booking_id, technician_id, diagnosis)
 SELECT id, technician_id, 'Test' FROM public.bookings;
DO $$
BEGIN
  FOR invalid IN -1..0 LOOP
    BEGIN
      INSERT INTO public.estimate_items (estimate_id,item_type,description,quantity,unit_price,total_price)
        SELECT id,'labour','Test',invalid,10,invalid*10 FROM public.repair_estimates;
      RAISE EXCEPTION 'Expected quantity constraint';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
  END LOOP;
END $$;
ROLLBACK;
