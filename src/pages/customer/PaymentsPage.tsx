import { CreditCard, CheckCircle2, Download, Receipt } from 'lucide-react';
import { useDataStore } from '@/stores/dataStore';

export default function PaymentsPage() {
  const { payments } = useDataStore();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Payments & Receipts
        </h1>
        <p className="text-sm text-slate mt-1">
          Review transaction receipts and secure payment history for all appliance services.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-border overflow-hidden">
        <div className="p-4 border-b border-border bg-ivory/50">
          <h2 className="text-xs font-bold uppercase tracking-wider text-charcoal flex items-center gap-2">
            <Receipt className="w-4 h-4 text-electric" />
            Transaction History
          </h2>
        </div>

        {payments.length === 0 ? (
          <div className="p-8 text-center text-slate text-sm">
            No payments recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {payments.map((p) => (
              <div
                key={p.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-mint/15 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-charcoal">
                        Payment for Booking {p.booking_id}
                      </span>
                      <span className="text-[10px] bg-electric/10 text-electric font-bold px-2 py-0.5 rounded uppercase">
                        {p.payment_method}
                      </span>
                    </div>
                    <p className="text-xs text-slate mt-0.5">
                      {new Date(p.created_at).toLocaleDateString()} • Ref: {p.razorpay_payment_id || 'CASH-SETTLED'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <span className="font-mono font-extrabold text-base text-charcoal">
                    ₹{p.amount}
                  </span>
                  <button
                    onClick={() => alert(`Receipt downloaded for transaction ${p.id}`)}
                    className="p-2 rounded-xl text-slate hover:text-electric hover:bg-ivory border border-border transition-colors"
                    title="Download Receipt"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
