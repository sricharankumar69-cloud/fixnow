import { LayoutDashboard, CalendarPlus, ClipboardList, MapPin, CreditCard, Star, HelpCircle, Settings } from 'lucide-react';
import { DashboardLayout } from '@/components/repair/DashboardLayout';

const navItems = [
  { icon: LayoutDashboard, label: 'Overview', path: '/customer' },
  { icon: CalendarPlus, label: 'Book a Service', path: '/customer/book' },
  { icon: ClipboardList, label: 'My Bookings', path: '/customer/bookings' },
  { icon: MapPin, label: 'Saved Addresses', path: '/customer/addresses' },
  { icon: CreditCard, label: 'Payments', path: '/customer/payments' },
  { icon: Star, label: 'Reviews', path: '/customer/reviews' },
  { icon: HelpCircle, label: 'Support', path: '/customer/support' },
  { icon: Settings, label: 'Settings', path: '/customer/settings' },
];

export default function CustomerLayout() {
  return <DashboardLayout items={navItems} />;
}
