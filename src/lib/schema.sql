-- FixNow Supabase PostgreSQL Schema
-- Fresh databases only. Existing databases require a separately reviewed migration.
BEGIN;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Roles Enum
CREATE TYPE user_role AS ENUM ('customer', 'technician', 'admin');
CREATE TYPE technician_approval_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');
CREATE TYPE booking_status_type AS ENUM (
  'pending',
  'finding_technician',
  'technician_assigned',
  'technician_on_way',
  'technician_arrived',
  'inspection_started',
  'estimate_submitted',
  'estimate_approved',
  'repair_in_progress',
  'completed',
  'cancelled'
);
CREATE TYPE estimate_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE item_type_enum AS ENUM ('labour', 'spare_part');
CREATE TYPE payment_type_enum AS ENUM ('inspection', 'repair');
CREATE TYPE payment_method_enum AS ENUM ('online', 'cash');
CREATE TYPE payment_status_enum AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE complaint_status_enum AS ENUM ('open', 'in_progress', 'resolved', 'closed');

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL CHECK (length(trim(full_name)) BETWEEN 1 AND 120),
  phone TEXT CHECK (length(phone) <= 32),
  avatar_url TEXT,
  role user_role DEFAULT 'customer' NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. Customer Addresses
CREATE TABLE IF NOT EXISTS public.customer_addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Home' CHECK (length(trim(label)) BETWEEN 1 AND 50),
  address_line1 TEXT NOT NULL CHECK (length(trim(address_line1)) BETWEEN 1 AND 300),
  address_line2 TEXT CHECK (length(address_line2) <= 300),
  city TEXT NOT NULL CHECK (length(trim(city)) BETWEEN 1 AND 100),
  state TEXT NOT NULL CHECK (length(trim(state)) BETWEEN 1 AND 100),
  pincode TEXT NOT NULL CHECK (pincode ~ '^[0-9]{6}$'),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  is_default BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. Appliance Categories
CREATE TABLE IF NOT EXISTS public.appliance_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  icon TEXT NOT NULL,
  description TEXT,
  display_order INT DEFAULT 0 NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. Services
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID NOT NULL REFERENCES public.appliance_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon TEXT,
  base_inspection_fee NUMERIC(10,2) DEFAULT 199.00 NOT NULL CHECK (base_inspection_fee BETWEEN 0 AND 99999999.99),
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  display_order INT DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. Technician Profiles
CREATE TABLE IF NOT EXISTS public.technician_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  experience_years INT DEFAULT 1 NOT NULL,
  id_proof_url TEXT,
  certificate_url TEXT,
  approval_status technician_approval_status DEFAULT 'pending' NOT NULL,
  is_online BOOLEAN DEFAULT FALSE NOT NULL,
  current_latitude DOUBLE PRECISION,
  current_longitude DOUBLE PRECISION,
  service_radius_km INT DEFAULT 15 NOT NULL,
  bio TEXT,
  rating_avg NUMERIC(3,2) DEFAULT 5.00 NOT NULL,
  total_reviews INT DEFAULT 0 NOT NULL,
  total_jobs INT DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 6. Technician Skills
CREATE TABLE IF NOT EXISTS public.technician_skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  technician_id UUID NOT NULL REFERENCES public.technician_profiles(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(technician_id, service_id)
);

-- 7. Bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_ref TEXT UNIQUE NOT NULL,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  technician_id UUID REFERENCES public.technician_profiles(id) ON DELETE SET NULL,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
  address_id UUID NOT NULL REFERENCES public.customer_addresses(id) ON DELETE RESTRICT,
  status booking_status_type DEFAULT 'pending' NOT NULL,
  problem_description TEXT NOT NULL,
  problem_images TEXT[] DEFAULT ARRAY[]::TEXT[],
  preferred_date DATE NOT NULL,
  preferred_time_slot TEXT NOT NULL,
  inspection_fee NUMERIC(10,2) DEFAULT 199.00 NOT NULL CHECK (inspection_fee BETWEEN 0 AND 99999999.99),
  notes TEXT,
  cancelled_by UUID REFERENCES public.profiles(id),
  cancellation_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 8. Booking Status History
CREATE TABLE IF NOT EXISTS public.booking_status_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  status booking_status_type NOT NULL,
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 9. Repair Estimates
CREATE TABLE IF NOT EXISTS public.repair_estimates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID UNIQUE NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  technician_id UUID NOT NULL REFERENCES public.technician_profiles(id),
  diagnosis TEXT NOT NULL,
  total_amount NUMERIC(10,2) DEFAULT 0.00 NOT NULL CHECK (total_amount BETWEEN 0 AND 99999999.99),
  status estimate_status DEFAULT 'pending' NOT NULL,
  diagnosis_images TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 10. Estimate Items
CREATE TABLE IF NOT EXISTS public.estimate_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  estimate_id UUID NOT NULL REFERENCES public.repair_estimates(id) ON DELETE CASCADE,
  item_type item_type_enum NOT NULL,
  description TEXT NOT NULL,
  quantity INT DEFAULT 1 NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price BETWEEN 0 AND 99999999.99),
  total_price NUMERIC(10,2) NOT NULL CHECK (total_price = quantity * unit_price),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 11. Payments
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id),
  amount NUMERIC(10,2) NOT NULL CHECK (amount BETWEEN 0 AND 99999999.99),
  payment_type payment_type_enum NOT NULL,
  payment_method payment_method_enum DEFAULT 'online' NOT NULL,
  payment_status payment_status_enum DEFAULT 'pending' NOT NULL,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT UNIQUE,
  razorpay_signature TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 12. Technician Earnings
CREATE TABLE IF NOT EXISTS public.technician_earnings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  technician_id UUID NOT NULL REFERENCES public.technician_profiles(id) ON DELETE CASCADE,
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  gross_amount NUMERIC(10,2) NOT NULL,
  commission_rate NUMERIC(5,2) DEFAULT 15.00 NOT NULL,
  commission_amount NUMERIC(10,2) NOT NULL,
  net_amount NUMERIC(10,2) NOT NULL,
  status TEXT DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 13. Technician Withdrawals
CREATE TABLE IF NOT EXISTS public.technician_withdrawals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  technician_id UUID NOT NULL REFERENCES public.technician_profiles(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL CHECK (amount BETWEEN 0 AND 99999999.99),
  status TEXT DEFAULT 'pending' NOT NULL,
  bank_details JSONB NOT NULL DEFAULT '{}'::JSONB,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 14. Reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID UNIQUE NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id),
  technician_id UUID NOT NULL REFERENCES public.technician_profiles(id),
  rating INT CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 15. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'booking' NOT NULL,
  is_read BOOLEAN DEFAULT FALSE NOT NULL,
  data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 16. Complaints
CREATE TABLE IF NOT EXISTS public.complaints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status complaint_status_enum DEFAULT 'open' NOT NULL,
  resolution TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 17. Platform Settings
CREATE TABLE IF NOT EXISTS public.platform_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Only the application tables are in scope. Additional operations require explicit grants.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appliance_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technician_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technician_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repair_estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estimate_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technician_earnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technician_withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
  public.profiles,
  public.customer_addresses,
  public.appliance_categories,
  public.services,
  public.technician_profiles,
  public.technician_skills,
  public.bookings,
  public.booking_status_history,
  public.repair_estimates,
  public.estimate_items,
  public.payments,
  public.technician_earnings,
  public.technician_withdrawals,
  public.reviews,
  public.notifications,
  public.complaints,
  public.platform_settings
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.appliance_categories, public.services TO anon, authenticated;
CREATE POLICY active_categories ON public.appliance_categories FOR SELECT USING (is_active);
CREATE POLICY active_services ON public.services FOR SELECT USING (
  is_active AND EXISTS (SELECT 1 FROM public.appliance_categories WHERE id = category_id)
);

GRANT SELECT ON public.profiles, public.technician_profiles, public.customer_addresses,
  public.bookings, public.repair_estimates, public.estimate_items, public.booking_status_history,
  public.technician_earnings, public.technician_withdrawals, public.reviews,
  public.notifications, public.complaints, public.technician_skills TO authenticated;
GRANT SELECT (id, booking_id, customer_id, amount, payment_type, payment_method,
  payment_status, created_at, updated_at) ON public.payments TO authenticated;
GRANT UPDATE (full_name, phone) ON public.profiles TO authenticated;
CREATE POLICY own_profile ON public.profiles FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()) AND is_active);
CREATE POLICY edit_contact ON public.profiles FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()) AND is_active)
  WITH CHECK (id = (SELECT auth.uid()) AND is_active AND length(trim(full_name)) > 0);

-- These invoker functions inherit the caller's profile policies.
CREATE FUNCTION public.current_profile_role() RETURNS public.user_role
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active
$$;
CREATE POLICY technician_self ON public.technician_profiles FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) AND public.current_profile_role() = 'technician');

CREATE FUNCTION public.current_technician_id() RETURNS uuid
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
  SELECT id FROM public.technician_profiles WHERE user_id = auth.uid() AND approval_status = 'approved'
$$;
REVOKE ALL ON FUNCTION public.current_profile_role(), public.current_technician_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_profile_role(), public.current_technician_id() TO authenticated;

GRANT INSERT (customer_id, label, address_line1, address_line2, city, state, pincode,
  latitude, longitude, is_default) ON public.customer_addresses TO authenticated;
CREATE POLICY own_address ON public.customer_addresses FOR ALL TO authenticated
  USING (customer_id = (SELECT auth.uid()) AND public.current_profile_role() = 'customer')
  WITH CHECK (customer_id = (SELECT auth.uid()) AND public.current_profile_role() = 'customer');
CREATE POLICY visible_bookings ON public.bookings FOR SELECT TO authenticated USING (
  (customer_id = (SELECT auth.uid()) AND public.current_profile_role() = 'customer')
  OR technician_id = (SELECT public.current_technician_id())
  OR (SELECT public.current_profile_role()) = 'admin'
);
CREATE POLICY visible_history ON public.booking_status_history FOR SELECT TO authenticated
  USING (booking_id IN (SELECT id FROM public.bookings));
CREATE POLICY visible_estimates ON public.repair_estimates FOR SELECT TO authenticated
  USING (booking_id IN (SELECT id FROM public.bookings));
CREATE POLICY visible_items ON public.estimate_items FOR SELECT TO authenticated
  USING (estimate_id IN (SELECT id FROM public.repair_estimates));
CREATE POLICY own_payments ON public.payments FOR SELECT TO authenticated
  USING (customer_id = (SELECT auth.uid()) AND public.current_profile_role() = 'customer'
    AND booking_id IN (SELECT id FROM public.bookings));
CREATE POLICY own_technician_skills ON public.technician_skills FOR SELECT TO authenticated
  USING (technician_id = (SELECT public.current_technician_id()));
CREATE POLICY own_technician_earnings ON public.technician_earnings FOR SELECT TO authenticated
  USING (technician_id = (SELECT public.current_technician_id()));
CREATE POLICY own_technician_withdrawals ON public.technician_withdrawals FOR SELECT TO authenticated
  USING (technician_id = (SELECT public.current_technician_id()));
CREATE POLICY visible_reviews ON public.reviews FOR SELECT TO authenticated
  USING (booking_id IN (SELECT id FROM public.bookings));
CREATE POLICY own_notifications ON public.notifications FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) AND public.current_profile_role() IS NOT NULL);
CREATE POLICY own_complaints ON public.complaints FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) AND public.current_profile_role() IS NOT NULL);

-- Create a request and history entry together. Reuse the request UUID on retries.
CREATE FUNCTION public.request_booking(request_id uuid, service uuid, address uuid,
  description text, requested_date date, time_slot text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  caller uuid := auth.uid();
  fee numeric(10,2);
  created_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = caller AND is_active AND role = 'customer')
    OR NOT EXISTS (SELECT 1 FROM public.customer_addresses WHERE id = address AND customer_id = caller)
  THEN RAISE EXCEPTION 'Booking unavailable' USING ERRCODE = '42501'; END IF;

  IF request_id IS NULL OR nullif(trim(description), '') IS NULL OR length(description)>500
    OR requested_date IS NULL OR requested_date < (now() AT TIME ZONE 'Asia/Kolkata')::date
    OR time_slot IS NULL OR time_slot NOT IN (
      'Instant inspection','09:00 - 10:00','10:00 - 11:00','11:00 - 12:00','12:00 - 13:00',
      '14:00 - 15:00','15:00 - 16:00','16:00 - 17:00','17:00 - 18:00')
    OR (time_slot='Instant inspection' AND requested_date<>(now() AT TIME ZONE 'Asia/Kolkata')::date)
  THEN RAISE EXCEPTION 'Invalid booking details' USING ERRCODE = '22023'; END IF;

  SELECT s.base_inspection_fee INTO fee FROM public.services s
    JOIN public.appliance_categories c ON c.id = s.category_id
    WHERE s.id = service AND s.is_active AND c.is_active;
  IF fee IS NULL THEN RAISE EXCEPTION 'Service unavailable'; END IF;

  INSERT INTO public.bookings (id, booking_ref, customer_id, service_id, address_id,
    problem_description, preferred_date, preferred_time_slot, inspection_fee, status)
  VALUES (request_id, 'FXN-' || request_id::text, caller, service, address,
    description, requested_date, time_slot, fee, 'finding_technician')
  ON CONFLICT (id) DO NOTHING RETURNING id INTO created_id;

  IF created_id IS NOT NULL THEN
    INSERT INTO public.booking_status_history (booking_id, status, created_by)
      VALUES (created_id, 'finding_technician', caller);
  ELSIF NOT EXISTS (SELECT 1 FROM public.bookings b WHERE b.id = request_id
    AND b.customer_id = caller AND b.service_id = service AND b.address_id = address
    AND b.problem_description = description AND b.preferred_date = requested_date
    AND b.preferred_time_slot = time_slot)
  THEN RAISE EXCEPTION 'Booking request conflict'; END IF;
  RETURN request_id;
END;
$$;
REVOKE ALL ON FUNCTION public.request_booking(uuid,uuid,uuid,text,date,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_booking(uuid,uuid,uuid,text,date,text) TO authenticated;

-- Trigger: create profile automatically when auth.user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  assigned_role public.user_role := 'customer';
BEGIN
  IF NEW.raw_user_meta_data->>'role' = 'technician' THEN
    assigned_role := 'technician';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, phone, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'FixNow User'),
    NEW.raw_user_meta_data->>'phone',
    assigned_role
  );

  IF assigned_role = 'technician' THEN
    INSERT INTO public.technician_profiles (user_id, approval_status)
    VALUES (NEW.id, 'pending');
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Default Platform Settings Seed
INSERT INTO public.platform_settings (key, value, description)
VALUES 
  ('platform_commission_percent', '15', 'Default platform commission on completed repairs'),
  ('inspection_cancellation_fee', '50', 'Cancellation charge after technician reaches site'),
  ('service_search_radius_km', '20', 'Discovery radius for nearby technicians')
ON CONFLICT (key) DO NOTHING;


COMMIT;
