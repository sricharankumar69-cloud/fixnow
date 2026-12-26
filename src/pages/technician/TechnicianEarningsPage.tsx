import { useState } from 'react';
import { Wallet, TrendingUp, ArrowDownToLine, DollarSign, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useDataStore } from '@/stores/dataStore';

export default function TechnicianEarningsPage() {
  const { platformCommission } = useDataStore();
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('2500');
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);

  const grossEarnings = 18450;
  const commissionDeduction = Math.round((grossEarnings * platformCommission) / 100);
  const netEarnings = grossEarnings - commissionDeduction;
  const availableBalance = 4250;

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawSuccess(true);
    setTimeout(() => {
      setShowWithdrawModal(false);
      setWithdrawSuccess(false);
    }, 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal font-heading">
            Earnings & Payouts
          </h1>
          <p className="text-sm text-slate mt-1">
            Track daily gross service revenue, platform commissions, and bank withdrawals.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setShowWithdrawModal(true)}
          icon={<ArrowDownToLine className="w-4 h-4" />}
        >
          Request Withdrawal
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-border">
          <span className="text-xs text-slate">Available to Withdraw</span>
          <div className="text-2xl font-extrabold text-success font-mono mt-1">
            ₹{availableBalance}
          </div>
          <span className="text-xs text-success mt-1 block">Immediate UPI Transfer</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-border">
          <span className="text-xs text-slate">Gross Service Total</span>
          <div className="text-2xl font-extrabold text-charcoal font-mono mt-1">
            ₹{grossEarnings}
          </div>
          <span className="text-[11px] text-slate mt-1 block">Lifetime jobs completed</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-border">
          <span className="text-xs text-slate">Platform Fee ({platformCommission}%)</span>
          <div className="text-2xl font-extrabold text-slate font-mono mt-1">
            -₹{commissionDeduction}
          </div>
          <span className="text-[11px] text-slate mt-1 block">Auto-deducted</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-border">
          <span className="text-xs text-slate">Net Take-Home</span>
          <div className="text-2xl font-extrabold text-electric font-mono mt-1">
            ₹{netEarnings}
          </div>
          <span className="text-[11px] text-electric mt-1 block">85% retention rate</span>
        </div>
      </div>

      {/* Withdrawal History */}
      <div className="bg-white rounded-3xl border border-border overflow-hidden">
        <div className="p-4 border-b border-border bg-ivory/50">
          <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal">
            Payout History
          </h3>
        </div>

        <div className="divide-y divide-border text-xs">
          {[
            { id: 'WTD-9102', date: '2026-11-24', amount: '₹3,500', method: 'UPI: rajesh@okaxis', status: 'Processed' },
            { id: 'WTD-8921', date: '2026-11-17', amount: '₹4,200', method: 'Bank Transfer (HDFC)', status: 'Processed' },
            { id: 'WTD-7412', date: '2026-11-10', amount: '₹2,800', method: 'UPI: rajesh@okaxis', status: 'Processed' },
          ].map((w) => (
            <div key={w.id} className="p-4 flex items-center justify-between">
              <div>
                <span className="font-bold text-charcoal block">{w.id}</span>
                <span className="text-slate">{w.date} • {w.method}</span>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-charcoal block">{w.amount}</span>
                <span className="text-success font-semibold">{w.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Withdrawal Modal */}
      <Modal
        isOpen={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        title="Withdraw Funds"
      >
        {withdrawSuccess ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-success mx-auto" />
            <h4 className="font-bold text-base text-charcoal">Withdrawal Initiated</h4>
            <p className="text-xs text-slate">
              ₹{withdrawAmount} is being transferred to your linked bank account.
            </p>
          </div>
        ) : (
          <form onSubmit={handleWithdraw} className="space-y-4 text-xs">
            <div>
              <label htmlFor="withdrawal-amount" className="block font-semibold text-charcoal mb-1">Withdrawal Amount (₹)</label>
              <input
                id="withdrawal-amount"
                type="number"
                max={availableBalance}
                min={500}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-border font-mono font-bold text-sm"
                required
              />
              <p className="text-[10px] text-slate mt-1">Available balance: ₹{availableBalance}</p>
            </div>

            <div>
              <label htmlFor="destination-account" className="block font-semibold text-charcoal mb-1">Destination UPI ID or Account</label>
              <input
                id="destination-account"
                type="text"
                defaultValue="rajesh@okaxis"
                className="w-full p-2.5 rounded-xl border border-border"
                required
              />
            </div>

            <Button fullWidth type="submit" size="md">
              Confirm Instant Transfer
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
