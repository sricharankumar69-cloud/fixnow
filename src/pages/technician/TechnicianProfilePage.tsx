import { useCurrentTechnician } from './useCurrentTechnician';
import { useState } from 'react';
import { User, ShieldCheck, MapPin, Award, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';

export default function TechnicianProfilePage() {
  const { user } = useAuthStore();
  const currentTech = useCurrentTechnician();

  const [bio, setBio] = useState(currentTech?.bio || '');
  const [experience, setExperience] = useState(currentTech?.experience_years?.toString() || '7');
  const [radius, setRadius] = useState(currentTech?.service_radius_km?.toString() || '15');
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Technician Professional Profile
        </h1>
        <p className="text-sm text-slate mt-1">
          Manage your public credentials, service radius, and technical certifications.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-border space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label htmlFor="technician-name" className="block font-semibold text-charcoal mb-1">Full Name</label>
            <input
              id="technician-name"
              type="text"
              value={user?.full_name || 'Rajesh Kumar'}
              disabled
              className="w-full p-2.5 rounded-xl border border-border bg-ivory text-slate cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="experience-years" className="block font-semibold text-charcoal mb-1">
                Experience (Years)
              </label>
              <input
                id="experience-years"
                type="number"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-border"
                required
              />
            </div>
            <div>
              <label htmlFor="service-radius" className="block font-semibold text-charcoal mb-1">
                Service Radius (km)
              </label>
              <input
                id="service-radius"
                type="number"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-border"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="technician-bio" className="block font-semibold text-charcoal mb-1">Professional Bio</label>
            <textarea
              id="technician-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-border text-xs focus:outline-none focus:border-electric"
              required
            />
          </div>

          <div className="p-4 rounded-2xl bg-ivory border border-border space-y-2">
            <h4 className="font-bold text-charcoal uppercase text-[10px]">Verification & Documents</h4>
            <div className="flex items-center justify-between">
              <span className="text-slate">Aadhaar / National ID Proof:</span>
              <span className="text-success font-semibold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> Verified
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate">HVAC Technical Certificate:</span>
              <span className="text-success font-semibold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> Verified
              </span>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <Button type="submit" size="md">
              Save Profile
            </Button>
            {saved && (
              <span className="text-success font-semibold flex items-center gap-1">
                <Check className="w-4 h-4" /> Profile Updated
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
