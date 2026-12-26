import { useCurrentTechnician } from './useCurrentTechnician';
import { CheckCircle2, Calendar, Star } from 'lucide-react';
import { useDataStore } from '@/stores/dataStore';

export default function CompletedJobsPage() {
  const { bookings } = useDataStore();
  const currentTech = useCurrentTechnician();

  const completed = bookings.filter(
    (b) => b.technician_id === currentTech?.id && b.status === 'completed'
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Completed Jobs History
        </h1>
        <p className="text-sm text-slate mt-1">
          Archive of past repaired appliances and verified completions.
        </p>
      </div>

      {completed.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white border border-border text-center text-slate text-sm">
          No completed jobs yet.
        </div>
      ) : (
        <div className="space-y-3">
          {completed.map((job) => (
            <div
              key={job.id}
              className="p-5 rounded-2xl bg-white border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-mint/15 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-success" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-charcoal">{job.service?.name}</span>
                    <span className="text-[10px] font-mono font-bold text-slate">
                      {job.booking_ref}
                    </span>
                  </div>
                  <p className="text-xs text-slate mt-0.5">
                    Completed on {job.preferred_date} • {job.address?.city}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs text-slate block">Earned Net</span>
                <span className="text-sm font-mono font-extrabold text-success">
                  ₹{Math.round((job.inspection_fee + 450) * 0.85)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
