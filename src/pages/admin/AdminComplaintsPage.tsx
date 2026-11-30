import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useDataStore } from '@/stores/dataStore';

export default function AdminComplaintsPage() {
  const complaints = [
    {
      id: 'CMP-101',
      booking_ref: 'FXN-19832',
      customer_name: 'Alex Johnson',
      subject: 'Technician reached 10 minutes past time slot',
      status: 'resolved',
      created_at: '2026-11-27',
      resolution: 'Technician notified and ₹50 convenience discount credit applied to customer account.',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Customer Complaints & Dispute Resolution
        </h1>
        <p className="text-sm text-slate mt-1">
          Review reported issues, delayed visits, and warranty redressals.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-border overflow-hidden">
        <div className="divide-y divide-border text-xs">
          {complaints.map((c) => (
            <div key={c.id} className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-charcoal">{c.id}</span>
                  <span className="text-slate font-medium">Ref: {c.booking_ref}</span>
                  <span className="text-slate">• Customer: {c.customer_name}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-mint/15 text-success font-bold text-[10px] uppercase">
                  {c.status}
                </span>
              </div>
              <p className="font-bold text-charcoal text-sm">{c.subject}</p>
              {c.resolution && (
                <div className="p-3 bg-ivory rounded-xl text-slate text-[11px]">
                  <strong>Resolution:</strong> {c.resolution}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
