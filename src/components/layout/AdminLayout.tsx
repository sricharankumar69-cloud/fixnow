import { LayoutDashboard, Users, UserCheck, UserCog, ClipboardList, Layers, DollarSign, CreditCard, Percent, AlertTriangle, BarChart3, Settings } from 'lucide-react';
import { DashboardLayout } from '@/components/repair/DashboardLayout';

const navItems = [
  { icon: LayoutDashboard, label: 'Overview', path: '/admin' },
  { icon: Users, label: 'Customers', path: '/admin/customers' },
  { icon: UserCheck, label: 'Technicians', path: '/admin/technicians' },
  { icon: UserCog, label: 'Approvals', path: '/admin/approvals' },
  { icon: ClipboardList, label: 'Bookings', path: '/admin/bookings' },
  { icon: Layers, label: 'Services', path: '/admin/services' },
  { icon: DollarSign, label: 'Pricing', path: '/admin/pricing' },
  { icon: CreditCard, label: 'Payments', path: '/admin/payments' },
  { icon: Percent, label: 'Commission', path: '/admin/commission' },
  { icon: AlertTriangle, label: 'Complaints', path: '/admin/complaints' },
  { icon: BarChart3, label: 'Reports', path: '/admin/reports' },
  { icon: Settings, label: 'Settings', path: '/admin/settings' },
];

export default function AdminLayout() {
  return <DashboardLayout items={navItems} />;
}
