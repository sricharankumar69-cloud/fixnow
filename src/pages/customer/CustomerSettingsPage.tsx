import { useState } from 'react';
import { User, Phone, Mail, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';

export default function CustomerSettingsPage() {
  const { user, updateProfile } = useAuthStore();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saved, setSaved] = useState(false);

  const [error, setError] = useState('');
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const result = await updateProfile({ full_name: fullName, phone });
    setError(result.error || '');
    if (result.error) return;
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Account Settings
        </h1>
        <p className="text-sm text-slate mt-1">
          Manage your personal profile and notification preferences.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-border space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p role="alert">{error}</p>}
          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1" htmlFor="full-name">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="full-name" maxLength={120}
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border text-xs focus:outline-none focus:border-electric"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1" htmlFor="email">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border text-xs bg-ivory text-slate cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1" htmlFor="phone">Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="phone" maxLength={32}
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border text-xs focus:outline-none focus:border-electric"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <Button type="submit" size="md">
              Save Profile Changes
            </Button>
            {saved && (
              <span className="text-xs text-success font-semibold flex items-center gap-1">
                <Check className="w-4 h-4" /> Profile Updated
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
