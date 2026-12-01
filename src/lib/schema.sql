-- FixNow Supabase PostgreSQL Schema
-- Premium, Full-Stack, Location-Based Appliance Repair Marketplace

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
  full_name TEXT NOT NULL,
  phone TEXT,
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
  label TEXT NOT NULL DEFAULT 'Home',
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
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
  base_inspection_fee NUMERIC(10,2) DEFAULT 199.00 NOT NULL,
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
  inspection_fee NUMERIC(10,2) DEFAULT 199.00 NOT NULL,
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
  total_amount NUMERIC(10,2) DEFAULT 0.00 NOT NULL,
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
  quantity INT DEFAULT 1 NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL,
  total_price NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 11. Payments
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id),
  amount NUMERIC(10,2) NOT NULL,
  payment_type payment_type_enum NOT NULL,
  payment_method payment_method_enum DEFAULT 'online' NOT NULL,
  payment_status payment_status_enum DEFAULT 'pending' NOT NULL,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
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
  amount NUMERIC(10,2) NOT NULL,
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

-- Row Level Security (RLS) Policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technician_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repair_estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estimate_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technician_earnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

-- Profiles: Anyone authenticated can read their own profile, Admins read all
CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Customer Addresses
CREATE POLICY "Customers can manage own addresses" ON public.customer_addresses FOR ALL USING (auth.uid() = customer_id);

-- Technician Profiles
CREATE POLICY "Public read approved technicians" ON public.technician_profiles FOR SELECT USING (approval_status = 'approved' OR auth.uid() = user_id);
CREATE POLICY "Technicians update own profile" ON public.technician_profiles FOR UPDATE USING (auth.uid() = user_id);

-- Bookings
CREATE POLICY "Customers manage own bookings" ON public.bookings FOR ALL USING (auth.uid() = customer_id);
CREATE POLICY "Technicians view assigned bookings" ON public.bookings FOR SELECT USING (
  technician_id IN (SELECT id FROM public.technician_profiles WHERE user_id = auth.uid())
);
CREATE POLICY "Technicians update assigned bookings" ON public.bookings FOR UPDATE USING (
  technician_id IN (SELECT id FROM public.technician_profiles WHERE user_id = auth.uid())
);

-- Trigger: create profile automatically when auth.user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  assigned_role user_role := 'customer';
BEGIN
  IF NEW.raw_user_meta_data->>'role' = 'technician' THEN
    assigned_role := 'technician';
  ELSIF NEW.raw_user_meta_data->>'role' = 'admin' THEN
    assigned_role := 'admin';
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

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
