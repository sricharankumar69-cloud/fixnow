import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Power,
  TrendingUp,
  Briefcase,
  BellRing,
  Star,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Wrench,
  Navigation,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDataStore } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';

export default function TechnicianOverview() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { technicians, bookings, toggleTechnicianOnline, acceptBooking } = useDataStore();

  const currentTech = technicians[0];
  const isOnline = currentTech?.is_online ?? true;

  // Bookings that need technician acceptance
  const incomingRequests = bookings.filter(
    (b) => b.status === 'finding_technician' || b.status === 'pending'
  );

  // Active jobs assigned to this technician
  const activeJobs = bookings.filter(
    (b) =>
      b.technician_id === currentTech.id &&
      b.status !== 'completed' &&
      b.status !== 'cancelled'
  );

  const completedJobs = bookings.filter(
    (b) => b.technician_id === currentTech.id && b.status === 'completed'
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Top Status & Online/Offline Toggle Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-border shadow-xs">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={user?.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
              alt="Tech"
              className="w-14 h-14 rounded-2xl object-cover border-2 border-border"
            />
            <span
              className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                isOnline ? 'bg-mint' : 'bg-slate'
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-charcoal font-heading">
                {user?.full_name || 'Rajesh Kumar'}
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-mint/15 text-success">
                Verified Pro
              </span>
            </div>
            <p className="text-xs text-slate mt-0.5">
              Service Range: {currentTech?.service_radius_km || 15} km • DA-Daikin & LG Certified
            </p>
          </div>
        </div>

        {/* Online Toggle */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-charcoal">
            Status: <span className={isOnline ? 'text-success' : 'text-slate'}>{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
          </span>
          <button
            onClick={() => toggleTechnicianOnline(currentTech.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              isOnline
                ? 'bg-mint text-white shadow-md shadow-mint/20'
                : 'bg-ivory text-charcoal border border-border'
            }`}
          >
            <Power className="w-4 h-4" />
            {isOnline ? 'Go Offline' : 'Go Online'}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Net Earnings", value: '₹3,450', icon: TrendingUp, color: 'text-electric', bg: 'bg-electric/10' },
          { label: 'Pending Requests', value: incomingRequests.length.toString(), icon: BellRing, color: 'text-warning', bg: 'bg-warning/10' },
          { label: 'Active Jobs', value: activeJobs.length.toString(), icon: Briefcase, color: 'text-mint', bg: 'bg-mint/10' },
          { label: 'Customer Rating', value: `${currentTech?.rating_avg || 4.9} ★`, icon: Star, color: 'text-warning', bg: 'bg-warning/10' },
        ].map((item) => (
          <div key={item.label} className="p-5 rounded-2xl bg-white border border-border">
            <div className={`w-9 h-9 rounded-xl ${item.bg} flex items-center justify-center mb-3`}>
              <item.icon className={`w-4 h-4 ${item.color}`} />
            </div>
            <span className="text-2xl font-extrabold text-charcoal font-heading font-mono">
              {item.value}
            </span>
            <span className="text-xs text-slate block mt-0.5">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Incoming Job Requests (Animated) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-charcoal font-heading flex items-center gap-2">
            <BellRing className="w-4 h-4 text-electric animate-bounce" />
            Incoming Job Opportunities ({incomingRequests.length})
          </h3>
          <span
            onClick={() => navigate('/technician/requests')}
            className="text-xs font-semibold text-electric cursor-pointer hover:underline"
          >
            View all →
          </span>
        </div>

        {incomingRequests.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white border border-border text-center text-sm text-slate">
            No pending incoming requests in your radius right now. Keep your status Online to receive requests!
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {incomingRequests.map((req) => (
              <motion.div
                key={req.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-5 rounded-2xl bg-white border-2 border-electric/30 shadow-md space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate">
                      {req.booking_ref}
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-electric/10 text-electric">
                      ~3.2 km away
                    </span>
                  </div>
                  <span className="font-mono font-bold text-sm text-charcoal">
                    Inspection: ₹{req.inspection_fee}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-charcoal">{req.service?.name}</h4>
                  <p className="text-xs text-slate mt-1 line-clamp-2">
                    {req.problem_description}
                  </p>
                </div>

                <div className="text-xs text-slate space-y-1">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate" />
                    <span>{req.address?.city || 'Bengaluru'} - {req.address?.pincode}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate" />
                    <span>Slot: {req.preferred_date} ({req.preferred_time_slot})</span>
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <Button
                    size="sm"
                    fullWidth
                    onClick={() => acceptBooking(req.id, currentTech.id)}
                  >
                    Accept Job
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    fullWidth
                    onClick={() => alert('Request skipped')}
                  >
                    Decline
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Active Work In Progress */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-charcoal font-heading flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-mint" />
          Active Assigned Jobs ({activeJobs.length})
        </h3>

        {activeJobs.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white border border-border text-center text-sm text-slate">
            No active jobs in progress. Accept incoming requests above to begin jobs.
          </div>
        ) : (
          <div className="space-y-3">
            {activeJobs.map((job) => (
              <div
                key={job.id}
                className="p-5 rounded-2xl bg-white border border-border flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-charcoal">{job.booking_ref}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-warning/15 text-warning uppercase">
                      {job.status.replace('_', ' ')}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-charcoal">{job.service?.name}</h4>
                  <p className="text-xs text-slate">
                    Customer: {job.address?.address_line1}, {job.address?.city}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    size="sm"
                    onClick={() => navigate('/technician/active')}
                    iconRight={<ArrowRight className="w-4 h-4" />}
                  >
                    Manage Job Workflow
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
