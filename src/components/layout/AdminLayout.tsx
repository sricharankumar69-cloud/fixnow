import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard, Users, UserCheck, UserCog,
  ClipboardList, Layers, DollarSign, CreditCard,
  Percent, AlertTriangle, BarChart3, Settings,
  LogOut, Wrench, ChevronLeft, Menu, Shield,
} from 'lucide-react';
import { NotificationsPopover } from '@/components/common/NotificationsPopover';
import { useAuthStore } from '@/stores/authStore';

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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuthStore();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10 shrink-0">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-electric rounded-lg flex items-center justify-center">
            <Wrench className="w-4 h-4 text-white" />
          </div>
          {sidebarOpen && (
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold font-heading text-white">
                Fix<span className="text-electric">Now</span>
              </span>
              <span className="text-[10px] font-medium text-electric bg-electric/15 px-1.5 py-0.5 rounded">Admin</span>
            </div>
          )}
        </Link>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden lg:flex p-1.5 rounded-lg text-slate hover:text-white hover:bg-white/10 transition-colors"
        >
          <ChevronLeft className={`w-4 h-4 transition-transform ${!sidebarOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-electric text-white'
                  : 'text-slate hover:text-white hover:bg-white/8'
              }`}
            >
              <item.icon className="w-[18px] h-[18px] shrink-0" />
              {(sidebarOpen || mobileSidebarOpen) && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-white/10 shrink-0">
        <div className={`flex items-center gap-3 px-3 py-2 ${sidebarOpen ? '' : 'justify-center'}`}>
          <div className="w-8 h-8 rounded-full bg-electric/20 flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4 text-electric" />
          </div>
          {(sidebarOpen || mobileSidebarOpen) && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.full_name || 'Admin'}</p>
              <p className="text-xs text-slate truncate">{user?.email}</p>
            </div>
          )}
        </div>
        <button
          onClick={handleSignOut}
          className={`flex items-center gap-3 w-full px-3 py-2.5 mt-1 rounded-xl text-sm font-medium text-slate hover:text-error hover:bg-error/10 transition-colors ${
            !sidebarOpen && !mobileSidebarOpen ? 'justify-center' : ''
          }`}
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          {(sidebarOpen || mobileSidebarOpen) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Desktop Sidebar - Dark theme for admin */}
      <motion.aside
        animate={{ width: sidebarOpen ? 256 : 72 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="hidden lg:block bg-midnight border-r border-white/10 shrink-0 h-screen sticky top-0 overflow-hidden"
      >
        <SidebarContent />
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-midnight/50 backdrop-blur-sm"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 35 }}
              className="absolute left-0 top-0 bottom-0 w-72 bg-midnight shadow-xl"
            >
              <SidebarContent />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-border h-16 flex items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate hover:text-charcoal hover:bg-ivory transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold text-charcoal font-heading">
              {navItems.find((item) => item.path === location.pathname)?.label || 'Admin Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {!user && (
              <Link
                to="/auth/login"
                className="text-xs font-semibold text-electric hover:underline px-2 py-1"
              >
                Sign In
              </Link>
            )}
            <NotificationsPopover role="admin" />
          </div>
        </header>

        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
