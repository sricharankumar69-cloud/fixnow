import { LayoutDashboard, BellRing, Briefcase, CheckCircle2, Wallet, Star, UserCircle, Settings } from 'lucide-react';
import { DashboardLayout } from '@/components/repair/DashboardLayout';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/technician' },
  { icon: BellRing, label: 'New Requests', path: '/technician/requests' },
  { icon: Briefcase, label: 'Active Jobs', path: '/technician/active' },
  { icon: CheckCircle2, label: 'Completed Jobs', path: '/technician/completed' },
  { icon: Wallet, label: 'Earnings', path: '/technician/earnings' },
  { icon: Star, label: 'Reviews', path: '/technician/reviews' },
  { icon: UserCircle, label: 'Profile', path: '/technician/profile' },
  { icon: Settings, label: 'Settings', path: '/technician/settings' },
];

export default function TechnicianLayout() {
  return <DashboardLayout items={navItems} />;
}
