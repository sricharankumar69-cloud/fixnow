import { useState } from 'react';
import { Settings, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function AdminSettingsPage() {
  const [platformName, setPlatformName] = useState('FixNow Technologies Inc.');
  const [supportEmail, setSupportEmail] = useState('support@fixnow.in');
  const [searchRadius, setSearchRadius] = useState('20');
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Platform Configuration & Rules
        </h1>
        <p className="text-sm text-slate mt-1">
          Global defaults for technician discovery radius, contact emails, and marketplace parameters.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-border space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label htmlFor="entity-name" className="block font-semibold text-charcoal mb-1">Platform Entity Name</label>
            <input
              id="entity-name"
              type="text"
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-border"
              required
            />
          </div>

          <div>
            <label htmlFor="support-email" className="block font-semibold text-charcoal mb-1">Customer Support Email</label>
            <input
              id="support-email"
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-border"
              required
            />
          </div>

          <div>
            <label htmlFor="search-radius" className="block font-semibold text-charcoal mb-1">
              Default Technician Search Radius (km)
            </label>
            <input
              id="search-radius"
              type="number"
              value={searchRadius}
              onChange={(e) => setSearchRadius(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-border"
              required
            />
          </div>

          <div className="pt-2 flex items-center gap-3">
            <Button type="submit" size="md">
              Save Global Configuration
            </Button>
            {saved && (
              <span className="text-success font-semibold flex items-center gap-1">
                <Check className="w-4 h-4" /> Changes Applied
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
