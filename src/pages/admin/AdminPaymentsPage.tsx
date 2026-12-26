import { CreditCard, CheckCircle2, Receipt, ShieldCheck } from 'lucide-react';
import { useDataStore } from '@/stores/dataStore';

export default function AdminPaymentsPage() {
  const { payments, platformCommission } = useDataStore();

  const totalProcessed = payments.reduce((sum, p) => sum + p.amount, 0);
  const platformFeeEarned = Math.round((totalProcessed * platformCommission) / 100);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Payments & Transaction Ledger
        </h1>
        <p className="text-sm text-slate mt-1">
          Audit customer payments, Razorpay transaction IDs, cash settlements, and platform fees.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-border">
          <span className="text-xs text-slate">Recorded Payments</span>
          <div className="text-2xl font-extrabold text-charcoal font-mono mt-1">
            ₹{totalProcessed.toLocaleString()}
          </div>
          <span className="text-xs text-success mt-1 block">{payments.length} transaction(s)</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-border">
          <span className="text-xs text-slate">Commission Cut ({platformCommission}%)</span>
          <div className="text-2xl font-extrabold text-electric font-mono mt-1">
            ₹{platformFeeEarned.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate mt-1 block">Based on current rate</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-border">
          <span className="text-xs text-slate">Gateway Verification</span>
          <div className="text-lg font-bold text-success mt-1 flex items-center gap-1.5">
            <ShieldCheck className="w-5 h-5" /> Active
          </div>
          <span className="text-[11px] text-slate mt-1 block">Razorpay & Cash Ledger</span>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-border overflow-hidden">
        <div className="p-4 border-b border-border bg-ivory/50 flex items-center gap-2">
          <Receipt className="w-4 h-4 text-electric" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-charcoal">
            Transaction History
          </h2>
        </div>

        {payments.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate">
            No transactions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto focus-visible:outline-offset-[-3px]" tabIndex={0} role="region" aria-label="Payments">
            <table className="w-full text-left text-xs">
              <thead className="bg-ivory border-b border-border text-slate">
                <tr>
                  <th className="p-4">Payment ID</th>
                  <th className="p-4">Booking</th>
                  <th className="p-4">Method</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-ivory/50">
                    <td className="p-4 font-mono font-bold text-charcoal">
                      {p.razorpay_payment_id || p.id}
                    </td>
                    <td className="p-4 font-mono text-slate">{p.booking_id}</td>
                    <td className="p-4 uppercase font-semibold text-charcoal">{p.payment_method}</td>
                    <td className="p-4 capitalize text-slate">{p.payment_type}</td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-mint/10 text-emerald-900 font-bold text-[10px] uppercase">
                        <CheckCircle2 className="w-3 h-3" />
                        {p.payment_status}
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono font-bold text-charcoal">
                      ₹{p.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
