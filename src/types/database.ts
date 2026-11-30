// Database types
export type UserRole = 'customer' | 'technician' | 'admin';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomerAddress {
  id: string;
  customer_id: string;
  label: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pincode: string;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
  created_at: string;
}

export interface TechnicianProfile {
  id: string;
  user_id: string;
  experience_years: number;
  id_proof_url: string | null;
  certificate_url: string | null;
  approval_status: 'pending' | 'approved' | 'rejected' | 'suspended';
  is_online: boolean;
  current_latitude: number | null;
  current_longitude: number | null;
  service_radius_km: number;
  bio: string | null;
  rating_avg: number;
  total_reviews: number;
  total_jobs: number;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}

export interface TechnicianSkill {
  id: string;
  technician_id: string;
  service_id: string;
  created_at: string;
}

export interface ApplianceCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Service {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  base_inspection_fee: number;
  is_active: boolean;
  display_order: number;
  created_at: string;
  category?: ApplianceCategory;
}

export type BookingStatus =
  | 'pending'
  | 'finding_technician'
  | 'technician_assigned'
  | 'technician_on_way'
  | 'technician_arrived'
  | 'inspection_started'
  | 'estimate_submitted'
  | 'estimate_approved'
  | 'repair_in_progress'
  | 'completed'
  | 'cancelled';

export interface Booking {
  id: string;
  customer_id: string;
  technician_id: string | null;
  service_id: string;
  address_id: string;
  status: BookingStatus;
  problem_description: string;
  problem_images: string[];
  preferred_date: string;
  preferred_time_slot: string;
  inspection_fee: number;
  booking_ref: string;
  notes: string | null;
  cancelled_by: string | null;
  cancellation_reason: string | null;
  created_at: string;
  updated_at: string;
  service?: Service;
  customer?: Profile;
  technician?: TechnicianProfile;
  address?: CustomerAddress;
  estimate?: RepairEstimate;
}

export interface BookingStatusHistory {
  id: string;
  booking_id: string;
  status: BookingStatus;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

export interface RepairEstimate {
  id: string;
  booking_id: string;
  technician_id: string;
  diagnosis: string;
  total_amount: number;
  status: 'pending' | 'approved' | 'rejected';
  diagnosis_images: string[];
  created_at: string;
  updated_at: string;
  items?: EstimateItem[];
}

export interface EstimateItem {
  id: string;
  estimate_id: string;
  item_type: 'labour' | 'spare_part';
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  customer_id: string;
  amount: number;
  payment_type: 'inspection' | 'repair';
  payment_method: 'online' | 'cash';
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded';
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  created_at: string;
  updated_at: string;
}

export interface TechnicianEarning {
  id: string;
  technician_id: string;
  booking_id: string;
  gross_amount: number;
  commission_rate: number;
  commission_amount: number;
  net_amount: number;
  status: 'pending' | 'available' | 'withdrawn';
  created_at: string;
}

export interface TechnicianWithdrawal {
  id: string;
  technician_id: string;
  amount: number;
  status: 'pending' | 'processed' | 'rejected';
  bank_details: Record<string, string>;
  processed_at: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  booking_id: string;
  customer_id: string;
  technician_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  customer?: Profile;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'booking' | 'payment' | 'system' | 'promotion';
  is_read: boolean;
  data: Record<string, unknown> | null;
  created_at: string;
}

export interface Complaint {
  id: string;
  booking_id: string;
  user_id: string;
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  resolution: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlatformSettings {
  id: string;
  key: string;
  value: string;
  description: string | null;
  updated_at: string;
}
