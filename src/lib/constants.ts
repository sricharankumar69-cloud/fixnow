export const COLORS = {
  midnight: '#101C2C',
  navy: '#172A42',
  electric: '#2563EB',
  brightBlue: '#3B82F6',
  mint: '#28C99A',
  ivory: '#F8FAFC',
  white: '#FFFFFF',
  charcoal: '#172033',
  slate: '#718096',
  border: '#E5EAF0',
  success: '#16A36A',
  warning: '#F5A623',
  error: '#E05252',
} as const;

export const BOOKING_STATUSES: Record<string, { label: string; color: string; step: number }> = {
  pending: { label: 'Request Received', color: COLORS.slate, step: 0 },
  finding_technician: { label: 'Finding Technician', color: COLORS.electric, step: 1 },
  technician_assigned: { label: 'Technician Assigned', color: COLORS.electric, step: 2 },
  technician_on_way: { label: 'Technician On The Way', color: COLORS.brightBlue, step: 3 },
  technician_arrived: { label: 'Technician Arrived', color: COLORS.brightBlue, step: 4 },
  inspection_started: { label: 'Inspection Started', color: COLORS.warning, step: 5 },
  estimate_submitted: { label: 'Estimate Submitted', color: COLORS.warning, step: 6 },
  estimate_approved: { label: 'Estimate Approved', color: COLORS.mint, step: 7 },
  repair_in_progress: { label: 'Repair In Progress', color: COLORS.mint, step: 8 },
  completed: { label: 'Completed', color: COLORS.success, step: 9 },
  cancelled: { label: 'Cancelled', color: COLORS.error, step: -1 },
};

export const TIME_SLOTS = [
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 13:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
];

export const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/#services' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Become a Technician', href: '/auth/register?role=technician' },
  { label: 'About Us', href: '/#about' },
];

export const SERVICES_DATA = [
  { name: 'AC Repair', slug: 'ac-repair', icon: 'Snowflake', description: 'Cooling issues, gas refill, compressor repair and more.', price: 199 },
  { name: 'Refrigerator Repair', slug: 'refrigerator-repair', icon: 'Thermometer', description: 'Not cooling, water leakage, thermostat issues and more.', price: 199 },
  { name: 'Washing Machine Repair', slug: 'washing-machine-repair', icon: 'WashingMachine', description: 'Drum issues, water inlet, drainage problems and more.', price: 149 },
  { name: 'Television Repair', slug: 'television-repair', icon: 'Monitor', description: 'Display issues, sound problems, power failures and more.', price: 249 },
  { name: 'Microwave Repair', slug: 'microwave-repair', icon: 'Microwave', description: 'Heating issues, turntable, door switch problems and more.', price: 149 },
  { name: 'Geyser Repair', slug: 'geyser-repair', icon: 'Flame', description: 'No hot water, thermostat, leakage issues and more.', price: 199 },
  { name: 'Water Purifier Repair', slug: 'water-purifier-repair', icon: 'Droplets', description: 'Filter change, UV lamp, membrane issues and more.', price: 149 },
  { name: 'Electrical Repairs', slug: 'electrical-repairs', icon: 'Zap', description: 'Wiring, switch, socket and circuit breaker issues.', price: 99 },
];

export const FAQ_DATA = [
  { question: 'How does FixNow work?', answer: 'Simply select the appliance that needs repair, describe the issue, and book an appointment. We\'ll match you with a verified local technician who will visit your home at the scheduled time.' },
  { question: 'Are the technicians verified?', answer: 'Yes, every technician on FixNow goes through a thorough verification process including identity verification, skill assessment, and background checks before being approved on our platform.' },
  { question: 'What is the inspection fee?', answer: 'The inspection fee covers the technician\'s visit to your home to diagnose the issue. It varies by appliance type and starts as low as ₹99. The repair cost is separate and provided as a transparent estimate after inspection.' },
  { question: 'Can I cancel a booking?', answer: 'Yes, you can cancel a booking before the technician has started the inspection. Cancellation policies may apply depending on the timing.' },
  { question: 'What payment methods are accepted?', answer: 'We accept online payments through UPI, debit cards, credit cards, and net banking via our secure payment gateway. Cash payment is also available for select services.' },
  { question: 'What if I\'m not satisfied with the repair?', answer: 'We stand behind the quality of our service. If you\'re not satisfied, you can raise a complaint through the app and our support team will assist you in resolving the issue.' },
];
