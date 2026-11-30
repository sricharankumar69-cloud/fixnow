import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Users,
  UserCheck,
  UserCog,
  ClipboardList,
  DollarSign,
  TrendingUp,
  Percent,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDataStore } from '@/stores/dataStore';

export default function AdminOverview() {
  const navigate = useNavigate();
  const { technicians, bookings, payments, platformCommission } = useDataStore();

  const pendingApprovals = technicians.filter((t) => t.approval_status === 'pending');
  const approvedTechnicians = technicians.filter((t) => t.approval_status === 'approved');
  const activeBookings = bookings.filter((b) => b.status !== 'completed' && b.status !== 'cancelled');
  const completedBookings = bookings.filter((b) => b.status === 'completed');

  const totalGMV = payments.reduce((sum, p) => sum + p.amount, 0) + 12500;
  const platformRevenue = Math.round((totalGMV * platformCommission) / 100);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-charcoal font-heading">
              Platform Operations Center
            </h1>
            <span className="text-[10px] font-mono bg-midnight text-white px-2 py-0.5 rounded font-bold">
              SUPERADMIN
            </span>
          </div>
          <p className="text-sm text-slate mt-1">
            Real-time marketplace health, technician verification queue, and transactional GMV.
          </p>
        </div>

        {pendingApprovals.length > 0 && (
          <Button
            size="sm"
            variant="mint"
            onClick={() => navigate('/admin/approvals')}
            icon={<UserCog className="w-4 h-4" />}
          >
            Review {pendingApprovals.length} Pending Technician{pendingApprovals.length > 1 ? 's' : ''}
          </Button>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Registered Customers', value: '1,280', icon: Users, color: 'text-electric', bg: 'bg-electric/10' },
          { label: 'Verified Technicians', value: approvedTechnicians.length.toString(), icon: UserCheck, color: 'text-mint', bg: 'bg-mint/10' },
          { label: 'Pending Approvals', value: pendingApprovals.length.toString(), icon: UserCog, color: 'text-warning', bg: 'bg-warning/10' },
          { label: 'Active Live Bookings', value: activeBookings.length.toString(), icon: ClipboardList, color: 'text-electric', bg: 'bg-electric/10' },
          { label: 'Completed Repairs', value: completedBookings.length.toString(), icon: CheckCircle2, color: 'text-success', bg: 'bg-success/10' },
          { label: 'Total Platform GMV', value: `₹${totalGMV.toLocaleString()}`, icon: DollarSign, color: 'text-charcoal', bg: 'bg-ivory' },
          { label: 'Platform Net Revenue', value: `₹${platformRevenue.toLocaleString()}`, icon: TrendingUp, color: 'text-success', bg: 'bg-mint/15' },
          { label: 'Active Commission Rate', value: `${platformCommission}%`, icon: Percent, color: 'text-electric', bg: 'bg-electric/10' },
        ].map((stat) => (
          <div key={stat.label} className="p-5 rounded-2xl bg-white border border-border">
            <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-charcoal font-heading font-mono">
              {stat.value}
            </div>
            <div className="text-xs text-slate mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Revenue & Booking Velocity Chart (Pure CSS/SVG) */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-border space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-charcoal font-heading">
              Weekly Service Volume & Revenue Velocity
            </h3>
            <p className="text-xs text-slate mt-0.5">
              Completed bookings and gross booking revenue over the last 7 days.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-success bg-mint/15 px-2.5 py-1 rounded-full">
            ↑ 24% vs Last Week
          </span>
        </div>

        {/* Visual Bar Chart */}
        <div className="pt-4 grid grid-cols-7 gap-2 sm:gap-4 items-end h-48 border-b border-border pb-3">
          {[
            { day: 'Mon', count: 18, height: '45%' },
            { day: 'Tue', count: 24, height: '60%' },
            { day: 'Wed', count: 22, height: '55%' },
            { day: 'Thu', count: 31, height: '78%' },
            { day: 'Fri', count: 28, height: '70%' },
            { day: 'Sat', count: 42, height: '95%' },
            { day: 'Sun', count: 36, height: '85%' },
          ].map((bar) => (
            <div key={bar.day} className="flex flex-col items-center h-full justify-end group">
              <span className="text-[10px] font-mono font-bold text-slate mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {bar.count}
              </span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: bar.height }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="w-full max-w-[42px] rounded-t-xl bg-electric group-hover:bg-blue-700 transition-colors"
              />
              <span className="text-xs font-semibold text-charcoal mt-2">{bar.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="bg-white rounded-3xl border border-border overflow-hidden">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h3 className="font-bold text-sm text-charcoal font-heading">
            Live Booking Feed
          </h3>
          <span
            onClick={() => navigate('/admin/bookings')}
            className="text-xs font-semibold text-electric cursor-pointer hover:underline"
          >
            Manage all bookings →
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory border-b border-border text-slate">
              <tr>
                <th className="p-3.5">Reference</th>
                <th className="p-3.5">Appliance Service</th>
                <th className="p-3.5">Date & Slot</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {bookings.slice(0, 5).map((bk) => (
                <tr key={bk.id} className="hover:bg-ivory/50 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-charcoal">{bk.booking_ref}</td>
                  <td className="p-3.5 text-charcoal font-medium">{bk.service?.name}</td>
                  <td className="p-3.5 text-slate">{bk.preferred_date} ({bk.preferred_time_slot})</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-full font-bold uppercase text-[10px] bg-electric/10 text-electric">
                      {bk.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="p-3.5 text-right font-mono font-bold text-charcoal">
                    ₹{bk.inspection_fee}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
