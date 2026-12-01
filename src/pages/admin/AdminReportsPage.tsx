import { BarChart3, TrendingUp, Calendar, Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDataStore } from '@/stores/dataStore';

export default function AdminReportsPage() {
  const { payments, bookings, platformCommission } = useDataStore();

  const totalGMV = payments.reduce((sum, p) => sum + p.amount, 0) + 12500;
  const platformRevenue = Math.round((totalGMV * platformCommission) / 100);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal font-heading">
            Performance Analytics & Financial Reports
          </h1>
          <p className="text-sm text-slate mt-1">
            Reconciled revenue metrics, conversion funnel, and technician fulfillment rates.
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => alert('Exporting monthly statement CSV...')}
          icon={<Download className="w-4 h-4" />}
        >
          Export CSV Audit
        </Button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-3xl bg-white border border-border">
          <span className="text-xs text-slate">Total Settled Volume</span>
          <div className="text-2xl font-extrabold text-charcoal font-mono mt-1">
            ₹{totalGMV.toLocaleString()}
          </div>
          <span className="text-[11px] text-mint mt-1 block">100% verified payments</span>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-border">
          <span className="text-xs text-slate">Platform Net Revenue</span>
          <div className="text-2xl font-extrabold text-success font-mono mt-1">
            ₹{platformRevenue.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate mt-1 block">{platformCommission}% take rate</span>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-border">
          <span className="text-xs text-slate">Average Ticket Value</span>
          <div className="text-2xl font-extrabold text-electric font-mono mt-1">
            ₹840
          </div>
          <span className="text-[11px] text-slate mt-1 block">Inspection + repair average</span>
        </div>
      </div>

      {/* Fulfillment breakdown */}
      <div className="p-6 rounded-3xl bg-white border border-border space-y-4">
        <h3 className="font-bold text-sm text-charcoal font-heading">
          Service Request Fulfillment Funnel
        </h3>
        <div className="space-y-3 text-xs">
          <div>
            <div className="flex justify-between mb-1 text-slate font-medium">
              <span>Bookings Broadcast to Matching Technicians</span>
              <span className="text-charcoal font-bold">100%</span>
            </div>
            <div className="w-full bg-ivory h-2 rounded-full overflow-hidden border border-border">
              <div className="bg-electric h-full w-full" />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1 text-slate font-medium">
              <span>Technician Claim & Acceptance Rate</span>
              <span className="text-charcoal font-bold">94.2%</span>
            </div>
            <div className="w-full bg-ivory h-2 rounded-full overflow-hidden border border-border">
              <div className="bg-mint h-full w-[94.2%]" />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1 text-slate font-medium">
              <span>First-Visit Diagnosis & Estimate Approved</span>
              <span className="text-charcoal font-bold">88.5%</span>
            </div>
            <div className="w-full bg-ivory h-2 rounded-full overflow-hidden border border-border">
              <div className="bg-success h-full w-[88.5%]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
