import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard, CalendarPlus, ClipboardList, MapPin,
  CreditCard, Star, HelpCircle, Settings, LogOut,
  Wrench, ChevronLeft, Menu, User,
} from 'lucide-react';
import { NotificationsPopover } from '@/components/common/NotificationsPopover';
import { useAuthStore } from '@/stores/authStore';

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
      {/* Logo */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-border shrink-0">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-electric rounded-lg flex items-center justify-center">
            <Wrench className="w-4 h-4 text-white" />
          </div>
          {sidebarOpen && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-lg font-extrabold font-heading text-midnight"
            >
              Fix<span className="text-electric">Now</span>
            </motion.span>
          )}
        </Link>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden lg:flex p-1.5 rounded-lg text-slate hover:text-charcoal hover:bg-ivory transition-colors"
        >
          <ChevronLeft className={`w-4 h-4 transition-transform ${!sidebarOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Navigation */}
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
                  ? 'bg-electric/10 text-electric'
                  : 'text-slate hover:text-charcoal hover:bg-ivory'
              }`}
            >
              <item.icon className="w-[18px] h-[18px] shrink-0" />
              {(sidebarOpen || mobileSidebarOpen) && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-border shrink-0">
        <div className={`flex items-center gap-3 px-3 py-2 ${sidebarOpen ? '' : 'justify-center'}`}>
          <div className="w-8 h-8 rounded-full bg-electric/10 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-electric" />
          </div>
          {(sidebarOpen || mobileSidebarOpen) && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-charcoal truncate">{user?.full_name || 'Customer'}</p>
              <p className="text-xs text-slate truncate">{user?.email}</p>
            </div>
          )}
        </div>
        <button
          onClick={handleSignOut}
          className={`flex items-center gap-3 w-full px-3 py-2.5 mt-1 rounded-xl text-sm font-medium text-slate hover:text-error hover:bg-error/5 transition-colors ${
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
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: sidebarOpen ? 256 : 72 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="hidden lg:block bg-white border-r border-border shrink-0 h-screen sticky top-0 overflow-hidden"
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
              className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-xl"
            >
              <SidebarContent />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-border h-16 flex items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate hover:text-charcoal hover:bg-ivory transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold text-charcoal font-heading">
              {navItems.find((item) => item.path === location.pathname)?.label || 'Dashboard'}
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
            <NotificationsPopover role="customer" />
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
