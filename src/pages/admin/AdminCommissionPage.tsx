import { useState } from 'react';
import { Percent, ShieldAlert, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDataStore } from '@/stores/dataStore';

export default function AdminCommissionPage() {
  const { platformCommission, setPlatformCommission } = useDataStore();
  const [rate, setRate] = useState(platformCommission.toString());
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(rate);
    if (!isNaN(parsed) && parsed >= 0 && parsed <= 50) {
      setPlatformCommission(parsed);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Platform Take Rate & Commission
        </h1>
        <p className="text-sm text-slate mt-1">
          Configure the percentage commission deducted automatically on settled repair estimates.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-border space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="commission-rate" className="block text-xs font-semibold text-charcoal mb-1">
              Platform Take Rate (%)
            </label>
            <div className="relative">
              <Percent className="w-4 h-4 text-slate absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="commission-rate"
                type="number"
                min={0}
                max={50}
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-border font-mono font-bold text-base focus:outline-none focus:border-electric"
                required
              />
            </div>
            <p className="text-[11px] text-slate mt-1.5">
              Standard marketplace rate is 15%. Technicians retain the remaining {100 - (parseFloat(rate) || 0)}%.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-ivory border border-border space-y-2 text-xs">
            <h4 className="font-bold text-charcoal">Example Calculation on ₹1,000 Repair</h4>
            <div className="flex justify-between text-slate">
              <span>Gross Technician Invoiced:</span>
              <span className="font-mono font-bold text-charcoal">₹1,000.00</span>
            </div>
            <div className="flex justify-between text-slate">
              <span>Platform Commission ({rate}%):</span>
              <span className="font-mono font-bold text-electric">
                ₹{((1000 * (parseFloat(rate) || 0)) / 100).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-slate pt-1 border-t border-border">
              <span>Technician Net Pay:</span>
              <span className="font-mono font-bold text-success">
                ₹{(1000 - (1000 * (parseFloat(rate) || 0)) / 100).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <Button type="submit" size="md">
              Update Commission Rate
            </Button>
            {saved && (
              <span className="text-xs text-success font-semibold flex items-center gap-1">
                <Check className="w-4 h-4" /> Commission Saved
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
