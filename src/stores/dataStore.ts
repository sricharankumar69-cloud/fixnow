import { estimateTotal } from '@/lib/estimate';
import { isDemo } from '@/lib/supabase';
import { create } from 'zustand';
import type {
  Booking,
  CustomerAddress,
  TechnicianProfile,
  Service,
  ApplianceCategory,
  RepairEstimate,
  Payment,
  Review,
  Complaint,
  BookingStatus,
} from '@/types/database';

// Initial Mock Seed Data
export const INITIAL_CATEGORIES: ApplianceCategory[] = [
  { id: 'cat-1', name: 'Air Conditioner', slug: 'ac-repair', icon: 'Snowflake', description: 'Split & window AC services', display_order: 1, is_active: true, created_at: new Date().toISOString() },
  { id: 'cat-2', name: 'Refrigerator', slug: 'refrigerator-repair', icon: 'Thermometer', description: 'Single, double door & side-by-side', display_order: 2, is_active: true, created_at: new Date().toISOString() },
  { id: 'cat-3', name: 'Washing Machine', slug: 'washing-machine-repair', icon: 'WashingMachine', description: 'Front & top load repairs', display_order: 3, is_active: true, created_at: new Date().toISOString() },
  { id: 'cat-4', name: 'Television', slug: 'television-repair', icon: 'Monitor', description: 'LED, OLED & smart TV issues', display_order: 4, is_active: true, created_at: new Date().toISOString() },
  { id: 'cat-5', name: 'Microwave', slug: 'microwave-repair', icon: 'Microwave', description: 'Convection & grill microwave', display_order: 5, is_active: true, created_at: new Date().toISOString() },
  { id: 'cat-6', name: 'Geyser & Water Heater', slug: 'geyser-repair', icon: 'Flame', description: 'Instant & storage water geysers', display_order: 6, is_active: true, created_at: new Date().toISOString() },
  { id: 'cat-7', name: 'Water Purifier', slug: 'water-purifier-repair', icon: 'Droplets', description: 'RO, UV & alkaline systems', display_order: 7, is_active: true, created_at: new Date().toISOString() },
  { id: 'cat-8', name: 'Electrical & Wiring', slug: 'electrical-repairs', icon: 'Zap', description: 'Sockets, circuits & switchboards', display_order: 8, is_active: true, created_at: new Date().toISOString() },
];

export const INITIAL_SERVICES: Service[] = [
  { id: 'srv-1', category_id: 'cat-1', name: 'AC Not Cooling / Gas Refill', slug: 'ac-not-cooling', description: 'Inspection of compressor, refrigerant levels and condenser coils.', icon: 'Snowflake', base_inspection_fee: 199, is_active: true, display_order: 1, created_at: new Date().toISOString() },
  { id: 'srv-2', category_id: 'cat-1', name: 'AC Deep Power Jet Service', slug: 'ac-power-jet', description: 'Complete indoor and outdoor unit jet cleaning with foam.', icon: 'Snowflake', base_inspection_fee: 299, is_active: true, display_order: 2, created_at: new Date().toISOString() },
  { id: 'srv-3', category_id: 'cat-2', name: 'Fridge Not Cooling / Freezing', slug: 'fridge-cooling', description: 'Thermostat, relay, coil and capillary diagnosis.', icon: 'Thermometer', base_inspection_fee: 199, is_active: true, display_order: 1, created_at: new Date().toISOString() },
  { id: 'srv-4', category_id: 'cat-3', name: 'Washing Machine Drum & Motor', slug: 'wm-drum-motor', description: 'Vibration, noise, belt replacement and motor repair.', icon: 'WashingMachine', base_inspection_fee: 149, is_active: true, display_order: 1, created_at: new Date().toISOString() },
  { id: 'srv-5', category_id: 'cat-4', name: 'TV Display & Sound Problems', slug: 'tv-display-sound', description: 'Backlight repair, motherboard replacement and screen diagnostics.', icon: 'Monitor', base_inspection_fee: 249, is_active: true, display_order: 1, created_at: new Date().toISOString() },
  { id: 'srv-6', category_id: 'cat-5', name: 'Microwave Not Heating', slug: 'mw-not-heating', description: 'Magnetron, high voltage diode and fuse replacement.', icon: 'Microwave', base_inspection_fee: 149, is_active: true, display_order: 1, created_at: new Date().toISOString() },
  { id: 'srv-7', category_id: 'cat-6', name: 'Geyser Water Not Heating', slug: 'geyser-heating', description: 'Heating element, thermostat and safety valve inspection.', icon: 'Flame', base_inspection_fee: 199, is_active: true, display_order: 1, created_at: new Date().toISOString() },
  { id: 'srv-8', category_id: 'cat-7', name: 'Water Purifier Filter & Membrane', slug: 'ro-filter-service', description: 'Sediment, carbon filter change and TDS check.', icon: 'Droplets', base_inspection_fee: 149, is_active: true, display_order: 1, created_at: new Date().toISOString() },
  { id: 'srv-9', category_id: 'cat-8', name: 'Short Circuit & MCB Tripping', slug: 'electric-mcb', description: 'Diagnosis of short circuits, load imbalance and breaker faults.', icon: 'Zap', base_inspection_fee: 99, is_active: true, display_order: 1, created_at: new Date().toISOString() },
];

export const INITIAL_ADDRESSES: CustomerAddress[] = [
  {
    id: 'addr-1',
    customer_id: 'demo-customer-uuid-1',
    label: 'Home (Apartment)',
    address_line1: 'Flat 402, Skyline Residency, 12th Main',
    address_line2: 'Indiranagar 2nd Stage',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    latitude: 12.9716,
    longitude: 77.5946,
    is_default: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'addr-2',
    customer_id: 'demo-customer-uuid-1',
    label: 'Office',
    address_line1: 'Building 7, Embassy TechVillage, Outer Ring Rd',
    address_line2: 'Devarabisanahalli',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560103',
    latitude: 12.9248,
    longitude: 77.6833,
    is_default: false,
    created_at: new Date().toISOString(),
  },
];

export const INITIAL_TECHNICIANS: TechnicianProfile[] = [
  {
    id: 'tech-prof-1',
    user_id: 'demo-tech-uuid-1',
    experience_years: 7,
    id_proof_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400',
    certificate_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400',
    approval_status: 'approved',
    is_online: true,
    current_latitude: 12.9750,
    current_longitude: 77.6000,
    service_radius_km: 15,
    bio: 'Certified HVAC & refrigeration specialist with 7+ years hands-on field experience. Specializes in Daikin, LG, and Samsung.',
    rating_avg: 4.9,
    total_reviews: 148,
    total_jobs: 215,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    profile: {
      id: 'demo-tech-uuid-1',
      email: 'rajesh.tech@fixnow.in',
      full_name: 'Rajesh Kumar',
      phone: '+91 98123 45678',
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      role: 'technician',
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
  {
    id: 'tech-prof-2',
    user_id: 'tech-user-2',
    experience_years: 4,
    id_proof_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400',
    certificate_url: null,
    approval_status: 'pending',
    is_online: false,
    current_latitude: 12.9352,
    current_longitude: 77.6245,
    service_radius_km: 10,
    bio: 'Washing machine and microwave repair expert. Level 2 certified technician.',
    rating_avg: 4.7,
    total_reviews: 32,
    total_jobs: 45,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    profile: {
      id: 'tech-user-2',
      email: 'vikram.singh@fixnow.in',
      full_name: 'Vikram Singh',
      phone: '+91 98234 56789',
      avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      role: 'technician',
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  },
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'bk-101',
    booking_ref: 'FXN-20491',
    customer_id: 'demo-customer-uuid-1',
    technician_id: 'tech-prof-1',
    service_id: 'srv-1',
    address_id: 'addr-1',
    status: 'technician_on_way',
    problem_description: 'AC blowing lukewarm air, outdoor unit fan making whistling sound after 10 minutes of operation.',
    problem_images: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600',
    ],
    preferred_date: new Date().toISOString().split('T')[0],
    preferred_time_slot: '14:00 - 15:00',
    inspection_fee: 199,
    notes: 'Please ring flat bell 402 upon arrival.',
    cancelled_by: null,
    cancellation_reason: null,
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    updated_at: new Date().toISOString(),
    service: INITIAL_SERVICES[0],
    address: INITIAL_ADDRESSES[0],
    technician: INITIAL_TECHNICIANS[0],
  },
  {
    id: 'bk-102',
    booking_ref: 'FXN-19832',
    customer_id: 'demo-customer-uuid-1',
    technician_id: 'tech-prof-1',
    service_id: 'srv-3',
    address_id: 'addr-1',
    status: 'completed',
    problem_description: 'Refrigerator lower compartment not cooling, defrost drain clogged.',
    problem_images: [],
    preferred_date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
    preferred_time_slot: '11:00 - 12:00',
    inspection_fee: 199,
    notes: null,
    cancelled_by: null,
    cancellation_reason: null,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 3 + 7200000).toISOString(),
    service: INITIAL_SERVICES[2],
    address: INITIAL_ADDRESSES[0],
    technician: INITIAL_TECHNICIANS[0],
  },
];

interface DataState {
  categories: ApplianceCategory[];
  services: Service[];
  addresses: CustomerAddress[];
  technicians: TechnicianProfile[];
  bookings: Booking[];
  estimates: Record<string, RepairEstimate>;
  payments: Payment[];
  reviews: Review[];
  complaints: Complaint[];
  platformCommission: number;
  
  // Actions
  addAddress: (addr: Omit<CustomerAddress, 'id' | 'created_at'>) => void;
  createBooking: (bookingData: {
    serviceId: string;
    addressId: string;
    problemDescription: string;
    preferredDate: string;
    preferredTimeSlot: string;
    problemImages?: string[];
  }) => string;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  acceptBooking: (bookingId: string, technicianId: string) => void;
  submitEstimate: (estimateData: {
    bookingId: string;
    technicianId: string;
    diagnosis: string;
    items: { itemType: 'labour' | 'spare_part'; description: string; quantity: number; unitPrice: number }[];
  }) => void;
  approveEstimate: (bookingId: string) => void;
  rejectEstimate: (bookingId: string) => void;
  processPayment: (bookingId: string, paymentType: 'inspection' | 'repair', method: 'cash') => boolean;
  submitReview: (bookingId: string, technicianId: string, rating: number, comment: string) => void;
  toggleTechnicianOnline: (technicianId: string) => void;
  approveTechnician: (technicianId: string) => void;
  rejectTechnician: (technicianId: string) => void;
  suspendTechnician: (technicianId: string) => void;
  registerTechnicianApplication: (app: {
    fullName: string;
    email: string;
    phone: string;
    experienceYears: number;
    serviceRadiusKm: number;
    bio: string;
  }) => void;
  setPlatformCommission: (rate: number) => void;
}

export const useDataStore = create<DataState>((set, get) => ({
  categories: INITIAL_CATEGORIES,
  services: INITIAL_SERVICES,
  addresses: INITIAL_ADDRESSES,
  technicians: INITIAL_TECHNICIANS,
  bookings: INITIAL_BOOKINGS,
  estimates: {},
  payments: [
    {
      id: 'pay-1',
      booking_id: 'bk-102',
      customer_id: 'demo-customer-uuid-1',
      amount: 650,
      payment_type: 'repair',
      payment_method: 'cash',
      payment_status: 'completed',
      razorpay_order_id: null,
      razorpay_payment_id: null,
      razorpay_signature: null,
      created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
      updated_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
  ],
  reviews: [
    {
      id: 'rev-1',
      booking_id: 'bk-102',
      customer_id: 'demo-customer-uuid-1',
      technician_id: 'tech-prof-1',
      rating: 5,
      comment: 'Rajesh was extremely punctual and solved the refrigerator defrost issue within 45 minutes! Highly recommend FixNow.',
      created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
      customer: {
        id: 'demo-customer-uuid-1',
        email: 'alex.customer@fixnow.in',
        full_name: 'Alex Johnson',
        phone: '+91 98765 43210',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        role: 'customer',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    },
  ],
  complaints: [],
  platformCommission: 15,

  addAddress: (addr) => {
    const newAddress: CustomerAddress = {
      ...addr,
      id: `addr-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    set((state) => ({ addresses: [newAddress, ...state.addresses] }));
  },

  createBooking: (data) => {
    const service = get().services.find((s) => s.id === data.serviceId);
    const address = get().addresses.find((a) => a.id === data.addressId) || get().addresses[0];
    const bookingRef = `FXN-${Math.floor(10000 + Math.random() * 90000)}`;
    const newId = `bk-${Date.now()}`;

    const newBooking: Booking = {
      id: newId,
      booking_ref: bookingRef,
      customer_id: 'demo-customer-uuid-1',
      technician_id: null,
      service_id: data.serviceId,
      address_id: data.addressId,
      status: 'finding_technician',
      problem_description: data.problemDescription,
      problem_images: data.problemImages || [],
      preferred_date: data.preferredDate,
      preferred_time_slot: data.preferredTimeSlot,
      inspection_fee: service?.base_inspection_fee ?? 199,
      notes: null,
      cancelled_by: null,
      cancellation_reason: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      service,
      address,
    };

    set((state) => ({
      bookings: [newBooking, ...state.bookings],
    }));

    return newId;
  },

  updateBookingStatus: (bookingId, status) => {
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId ? { ...b, status, updated_at: new Date().toISOString() } : b
      ),
    }));
  },

  acceptBooking: (bookingId, technicianId) => {
    const tech = get().technicians.find((t) => t.id === technicianId);
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              technician_id: technicianId,
              technician: tech,
              status: 'technician_assigned',
              updated_at: new Date().toISOString(),
            }
          : b
      ),
    }));
  },

  submitEstimate: (estimateData) => {
    const booking = get().bookings.find(item => item.id === estimateData.bookingId);
    if (!booking) return;
    const items = [
      { itemType: 'labour' as const, description: 'Inspection', quantity: 1, unitPrice: booking.inspection_fee },
      ...estimateData.items,
    ];
    const total = estimateTotal(items);
    if (!isDemo || total === null) return;
    const estimateId = `est-${Date.now()}`;
    const estimate: RepairEstimate = {
      id: estimateId,
      booking_id: estimateData.bookingId,
      technician_id: estimateData.technicianId,
      diagnosis: estimateData.diagnosis,
      total_amount: total,
      status: 'pending',
      diagnosis_images: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      items: items.map((it, idx) => ({
        id: `est-item-${estimateId}-${idx}`,
        estimate_id: estimateId,
        item_type: it.itemType,
        description: it.description,
        quantity: it.quantity,
        unit_price: it.unitPrice,
        total_price: it.quantity * it.unitPrice,
        created_at: new Date().toISOString(),
      })),
    };

    set((state) => ({
      estimates: { ...state.estimates, [estimateData.bookingId]: estimate },
      bookings: state.bookings.map((b) =>
        b.id === estimateData.bookingId
          ? { ...b, status: 'estimate_submitted', estimate }
          : b
      ),
    }));
  },

  approveEstimate: (bookingId) => {
    set((state) => {
      const currentEstimate = state.estimates[bookingId];
      if (!currentEstimate) return state;
      const updatedEstimate = { ...currentEstimate, status: 'approved' as const };
      return {
        estimates: { ...state.estimates, [bookingId]: updatedEstimate },
        bookings: state.bookings.map((b) =>
          b.id === bookingId
            ? { ...b, status: 'repair_in_progress', estimate: updatedEstimate }
            : b
        ),
      };
    });
  },

  rejectEstimate: (bookingId) => {
    set((state) => {
      const currentEstimate = state.estimates[bookingId];
      if (!currentEstimate) return state;
      const updatedEstimate = { ...currentEstimate, status: 'rejected' as const };
      return {
        estimates: { ...state.estimates, [bookingId]: updatedEstimate },
        bookings: state.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'cancelled', estimate: updatedEstimate } : b
        ),
      };
    });
  },

  processPayment: (bookingId, paymentType, method) => {
    const booking = get().bookings.find((b) => b.id === bookingId);
    if (!isDemo || !booking || get().payments.some(payment =>
      payment.booking_id === bookingId && payment.payment_type === paymentType &&
      payment.payment_status === 'completed')) return false;
    const estimate = get().estimates[bookingId];
    if (paymentType === 'repair' &&
        (booking.status !== 'repair_in_progress' || estimate?.status !== 'approved')) return false;
    const amount = paymentType === 'inspection' ? booking.inspection_fee : estimate.total_amount;

    const payment: Payment = {
      id: `pay-${Date.now()}`,
      booking_id: bookingId,
      customer_id: booking?.customer_id || 'demo-customer-uuid-1',
      amount,
      payment_type: paymentType,
      payment_method: method,
      payment_status: 'completed',
      razorpay_order_id: null,
      razorpay_payment_id: null,
      razorpay_signature: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    set((state) => ({
      payments: [payment, ...state.payments],
      bookings: state.bookings.map((b) =>
        b.id === bookingId && paymentType === 'repair'
          ? { ...b, status: 'completed' }
          : b
      ),
    }));
    return true;
  },

  submitReview: (bookingId, technicianId, rating, comment) => {
    const newReview: Review = {
      id: `rev-${Date.now()}`,
      booking_id: bookingId,
      customer_id: 'demo-customer-uuid-1',
      technician_id: technicianId,
      rating,
      comment,
      created_at: new Date().toISOString(),
      customer: {
        id: 'demo-customer-uuid-1',
        email: 'alex.customer@fixnow.in',
        full_name: 'Alex Johnson',
        phone: '+91 98765 43210',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        role: 'customer',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    };

    set((state) => ({
      reviews: [newReview, ...state.reviews],
    }));
  },

  toggleTechnicianOnline: (technicianId) => {
    set((state) => ({
      technicians: state.technicians.map((t) =>
        t.id === technicianId ? { ...t, is_online: !t.is_online } : t
      ),
    }));
  },

  approveTechnician: (technicianId) => {
    set((state) => ({
      technicians: state.technicians.map((t) =>
        t.id === technicianId ? { ...t, approval_status: 'approved' } : t
      ),
    }));
  },

  rejectTechnician: (technicianId) => {
    set((state) => ({
      technicians: state.technicians.map((t) =>
        t.id === technicianId ? { ...t, approval_status: 'rejected' } : t
      ),
    }));
  },

  suspendTechnician: (technicianId) => {
    set((state) => ({
      technicians: state.technicians.map((t) =>
        t.id === technicianId ? { ...t, approval_status: 'suspended' } : t
      ),
    }));
  },

  registerTechnicianApplication: (app) => {
    const now = new Date().toISOString();
    const userId = `tech-user-${Date.now()}`;
    const newTech: TechnicianProfile = {
      id: `tech-prof-${Date.now()}`,
      user_id: userId,
      experience_years: app.experienceYears,
      id_proof_url: null,
      certificate_url: null,
      approval_status: 'pending',
      is_online: false,
      current_latitude: 12.9716,
      current_longitude: 77.5946,
      service_radius_km: app.serviceRadiusKm,
      bio: app.bio,
      rating_avg: 5.0,
      total_reviews: 0,
      total_jobs: 0,
      created_at: now,
      updated_at: now,
      profile: {
        id: userId,
        email: app.email,
        full_name: app.fullName,
        phone: app.phone,
        avatar_url: null,
        role: 'technician',
        is_active: true,
        created_at: now,
        updated_at: now,
      },
    };
    set((state) => ({
      technicians: [newTech, ...state.technicians],
    }));
  },

  setPlatformCommission: (rate) => set({ platformCommission: rate }),
}));
