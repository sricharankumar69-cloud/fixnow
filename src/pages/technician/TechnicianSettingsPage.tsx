import { useState } from 'react';
import { Bell, Lock, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function TechnicianSettingsPage() {
  const [jobAlerts, setJobAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Technician App Settings
        </h1>
        <p className="text-sm text-slate mt-1">
          Notification tones, incoming broadcast settings, and login security.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-border space-y-6">
        <div className="space-y-4">
          <h3 className="font-bold text-sm text-charcoal font-heading flex items-center gap-2">
            <Bell className="w-4 h-4 text-electric" />
            Incoming Job Notifications
          </h3>

          <label className="flex items-center justify-between p-3 rounded-xl bg-ivory border border-border cursor-pointer">
            <div>
              <span className="text-xs font-semibold text-charcoal block">Instant Push Sound</span>
              <span className="text-[11px] text-slate">Play loud chime when new job broadcast arrives</span>
            </div>
            <input
              type="checkbox"
              checked={jobAlerts}
              onChange={(e) => setJobAlerts(e.target.checked)}
              className="w-4 h-4 text-electric rounded"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-ivory border border-border cursor-pointer">
            <div>
              <span className="text-xs font-semibold text-charcoal block">SMS Backup Alerts</span>
              <span className="text-[11px] text-slate">Receive SMS alert if app is backgrounded</span>
            </div>
            <input
              type="checkbox"
              checked={smsAlerts}
              onChange={(e) => setSmsAlerts(e.target.checked)}
              className="w-4 h-4 text-electric rounded"
            />
          </label>
        </div>

        <div className="pt-4 border-t border-border flex items-center gap-3">
          <Button
            size="md"
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 2000);
            }}
          >
            Save Preferences
          </Button>
          {saved && (
            <span className="text-xs text-success font-semibold flex items-center gap-1">
              <Check className="w-4 h-4" /> Settings Saved
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
