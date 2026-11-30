import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  CalendarPlus,
  Clock,
  MapPin,
  ChevronRight,
  ShieldCheck,
  Phone,
  CheckCircle2,
  AlertCircle,
  Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';
import { useDataStore } from '@/stores/dataStore';
import { BOOKING_STATUSES } from '@/lib/constants';

export default function CustomerOverview() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { bookings, services, addresses } = useDataStore();

  const activeBooking = bookings.find(
    (b) => b.status !== 'completed' && b.status !== 'cancelled'
  );
  const previousBookings = bookings.filter((b) => b.status === 'completed');

  const statusConfig = activeBooking ? BOOKING_STATUSES[activeBooking.status] : null;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-midnight rounded-3xl p-6 lg:p-8 text-white relative overflow-hidden shadow-xl shadow-midnight/10"
      >
        <div className="absolute -right-10 -bottom-10 w-72 h-72 rounded-full bg-electric/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-electric backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-mint animate-pulse" />
              Verified On-Demand Service
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">
              Hello, {user?.full_name?.split(' ')[0] || 'Customer'} 👋
            </h2>
            <p className="text-sm text-slate leading-relaxed">
              Have an appliance that needs immediate attention? Our certified technicians are nearby and ready to assist you today.
            </p>
          </div>
          <Button
            size="lg"
            onClick={() => navigate('/customer/book')}
            icon={<CalendarPlus className="w-5 h-5" />}
            className="shrink-0 shadow-lg shadow-electric/25"
          >
            Book a Service
          </Button>
        </div>
      </motion.div>

      {/* Active Service Tracking Card */}
      {activeBooking && statusConfig && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl p-6 border-2 border-electric/20 shadow-lg shadow-electric/5"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-border">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-electric/10 flex items-center justify-center shrink-0">
                <Wrench className="w-6 h-6 text-electric" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-ivory border border-border text-charcoal">
                    {activeBooking.booking_ref}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-mint/15 text-success">
                    <span className="w-1.5 h-1.5 rounded-full bg-success animate-ping" />
                    Live Job
                  </span>
                </div>
                <h3 className="text-lg font-bold text-charcoal font-heading mt-1">
                  {activeBooking.service?.name}
                </h3>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/customer/bookings')}
              iconRight={<ChevronRight className="w-4 h-4" />}
            >
              View Full Timeline
            </Button>
          </div>

          {/* Timeline progress indicator */}
          <div className="py-6">
            <div className="flex items-center justify-between mb-3 text-sm">
              <span className="font-semibold text-charcoal">Current Status</span>
              <span className="font-bold text-electric">{statusConfig.label}</span>
            </div>
            <div className="w-full bg-ivory rounded-full h-2.5 overflow-hidden border border-border">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(15, (statusConfig.step / 9) * 100)}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="bg-electric h-full rounded-full"
              />
            </div>
          </div>

          {/* Assigned Technician Info */}
          {activeBooking.technician && (
            <div className="bg-ivory rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={activeBooking.technician.profile?.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
                  alt="Technician"
                  className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-xs"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-sm text-charcoal">
                      {activeBooking.technician.profile?.full_name}
                    </span>
                    <ShieldCheck className="w-4 h-4 text-electric" />
                  </div>
                  <p className="text-xs text-slate">
                    ★ {activeBooking.technician.rating_avg} ({activeBooking.technician.total_reviews} reviews) • {activeBooking.technician.experience_years} yrs exp
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:${activeBooking.technician.profile?.phone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-border text-xs font-semibold text-charcoal hover:border-electric transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-electric" />
                  Call Tech
                </a>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Grid: Recommended Services & Recent Activity */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recommended Services (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-charcoal font-heading">
              Popular Home Services
            </h3>
            <span
              onClick={() => navigate('/customer/book')}
              className="text-xs font-semibold text-electric cursor-pointer hover:underline"
            >
              View all services →
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {services.slice(0, 4).map((service) => (
              <motion.div
                key={service.id}
                whileHover={{ y: -3 }}
                onClick={() => navigate('/customer/book')}
                className="bg-white rounded-2xl p-4 border border-border hover:border-electric/30 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl bg-electric/10 flex items-center justify-center">
                      <Wrench className="w-4 h-4 text-electric" />
                    </div>
                    <span className="text-xs font-bold text-charcoal font-mono">
                      ₹{service.base_inspection_fee}
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm text-charcoal">{service.name}</h4>
                  <p className="text-xs text-slate mt-1 line-clamp-2">{service.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs font-medium text-electric">
                  <span>Book inspection</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Previous Bookings */}
          <div className="pt-4 space-y-3">
            <h3 className="text-base font-bold text-charcoal font-heading">
              Past Service History
            </h3>
            {previousBookings.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center border border-border text-sm text-slate">
                No past bookings yet.
              </div>
            ) : (
              previousBookings.map((bk) => (
                <div
                  key={bk.id}
                  className="bg-white rounded-2xl p-4 border border-border flex items-center justify-between"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-mint/15 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-success" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-charcoal">{bk.service?.name}</h4>
                      <p className="text-xs text-slate">
                        Completed on {bk.preferred_date} • Ref {bk.booking_ref}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/customer/bookings')}
                  >
                    View Details
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sidebar: Saved Addresses & Quick Help */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-5 border border-border space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-charcoal font-heading">Saved Addresses</h3>
              <span
                onClick={() => navigate('/customer/addresses')}
                className="text-xs font-semibold text-electric cursor-pointer hover:underline"
              >
                Manage
              </span>
            </div>

            <div className="space-y-3">
              {addresses.map((addr) => (
                <div key={addr.id} className="p-3 rounded-xl bg-ivory border border-border text-xs space-y-1">
                  <div className="flex items-center justify-between font-semibold text-charcoal">
                    <span>{addr.label}</span>
                    {addr.is_default && (
                      <span className="text-[10px] bg-electric/10 text-electric px-1.5 py-0.5 rounded">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-slate line-clamp-2">{addr.address_line1}, {addr.city}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Guarantee Card */}
          <div className="bg-navy rounded-3xl p-5 text-white space-y-3">
            <div className="w-9 h-9 rounded-xl bg-mint/20 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-mint" />
            </div>
            <h4 className="font-bold text-sm font-heading">30-Day FixNow Warranty</h4>
            <p className="text-xs text-slate leading-relaxed">
              All spare parts and labour carried out by FixNow certified technicians carry an unconditional 30-day service warranty.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
