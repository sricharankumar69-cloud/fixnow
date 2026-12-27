import { Paint, Scene } from '@/components/repair/Art';
import { isDemo } from '@/lib/supabase';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Mail, Lock, User, Phone, ArrowRight, Briefcase, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/stores/authStore';
import type { UserRole } from '@/types/database';
import { ConfirmEmail } from './ConfirmEmail';

const copyrightYear = new Date().getFullYear();

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const isTechnician = roleParam === 'technician';

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    experienceYears: '3',
    serviceRadiusKm: '15',
    bio: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState<{ email: string; role: 'customer' | 'technician' }>();
  const { signUp } = useAuthStore();
  const navigate = useNavigate();

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.fullName.trim()) errs.fullName = 'Full name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email address';
    if (!form.phone.trim()) errs.phone = 'Phone number is required';
    else if (!/^\d{10}$/.test(form.phone.replace(/\D/g, ''))) errs.phone = 'Enter a valid 10-digit phone number';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (isTechnician && !form.bio.trim()) {
      errs.bio = 'Please briefly describe your appliance repair specialties';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    const role: UserRole = isTechnician ? 'technician' : 'customer';
    const { error, needsConfirmation } = await signUp(form.email, form.password, form.fullName, role, form.phone, isTechnician ? {
      bio: form.bio.trim(), experience_years: Number(form.experienceYears), service_radius_km: Number(form.serviceRadiusKm),
    } : undefined).catch(() => ({ error: 'Unable to connect. Please try again.', needsConfirmation: false }));
    if (import.meta.env.DEV && isDemo && !error && isTechnician) {
      const { useDataStore } = await import('@/stores/dataStore');
      useDataStore.getState().registerTechnicianApplication({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        experienceYears: parseInt(form.experienceYears, 10) || 1,
        serviceRadiusKm: parseInt(form.serviceRadiusKm, 10) || 15,
        bio: form.bio,
      });
    }
    setIsLoading(false);

    if (error) {
      setErrors({ form: error });
    } else {
      setForm(current => ({ ...current, password: '', confirmPassword: '' }));
      if (needsConfirmation) setPending({ email: form.email.trim(), role });
      setSuccess(true);
    }
  };

  if (pending) {
    return (
      <main className="min-h-screen bg-ivory flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-5 rounded-2xl border border-border bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold font-heading text-midnight">Check your inbox</h1>
          <ConfirmEmail email={pending.email} role={pending.role} />
          <Link className="block text-center font-medium text-electric hover:underline" to="/auth/login">Back to sign in</Link>
        </div>
      </main>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-white rounded-2xl border border-border p-8 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-16 h-16 rounded-2xl bg-mint/15 mx-auto flex items-center justify-center mb-4"
          >
            <span className="text-3xl text-mint">✓</span>
          </motion.div>
          <h2 className="text-xl font-bold text-charcoal font-heading">
            {isTechnician ? 'Application Submitted!' : 'Account Created!'}
          </h2>
          <p className="text-sm text-slate mt-2 leading-relaxed">
            {isTechnician
              ? 'Check your email for account confirmation. An administrator must verify your application before you can accept jobs.'
              : 'Check your email for any required confirmation before opening your account.'}
          </p>
          <Button className="mt-6" onClick={() => navigate(isTechnician ? '/auth/login' : '/customer')}>
            {isTechnician ? 'Go to Login' : 'Open Customer Dashboard'}
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-5/12 bg-[#e2f0ff] relative flex-col justify-between p-10">
        <div className="relative">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="" width="38" height="38" />
            <span className="text-xl font-extrabold font-heading text-midnight tracking-tight">
              Fix<span className="text-electric">Now</span>
            </span>
          </Link>
        </div>
        <div className="fixnow auth-art"><Paint /><Scene /></div>
        <div className="relative">
          <h2 className="text-3xl font-bold text-midnight font-heading leading-tight">
            {isTechnician ? 'Grow Your Repair Business' : 'Get Your Appliances Fixed'}
          </h2>
          <p className="mt-3 text-slate text-sm leading-relaxed">
            {isTechnician
              ? 'Join our network of verified professionals and connect with customers who need your expertise.'
              : 'Join homeowners who trust FixNow for reliable, transparent home appliance repairs.'}
          </p>
        </div>
        <div className="relative text-xs text-slate">
          © {copyrightYear} FixNow
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden mb-8">
            <Link to="/" className="flex items-center gap-2.5">
              <img src="/favicon.svg" alt="" width="38" height="38" />
              <span className="text-xl font-extrabold font-heading text-midnight tracking-tight">
                Fix<span className="text-electric">Now</span>
              </span>
            </Link>
          </div>

          <h1 className="text-2xl font-bold text-charcoal font-heading">
            {isTechnician ? 'Apply as a Technician' : 'Create Your Account'}
          </h1>
          <p className="text-sm text-slate mt-1.5">
            Already have an account?{' '}
            <Link to="/auth/login" className="text-electric font-medium hover:underline">Sign in</Link>
          </p>

          {/* Role tabs */}
          <div className="mt-6 flex bg-white border border-border rounded-xl p-1 gap-1">
            <Link
              to="/auth/register"
              className={`flex-1 py-2 text-sm font-medium text-center rounded-lg transition-all ${
                !isTechnician ? 'bg-midnight text-white shadow-sm' : 'text-slate hover:text-charcoal'
              }`}
            >
              Customer
            </Link>
            <Link
              to="/auth/register?role=technician"
              className={`flex-1 py-2 text-sm font-medium text-center rounded-lg transition-all ${
                isTechnician ? 'bg-midnight text-white shadow-sm' : 'text-slate hover:text-charcoal'
              }`}
            >
              Technician
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {errors.form && (
              <div className="p-3 rounded-xl bg-error/10 border border-error/20 text-sm text-error">
                {errors.form}
              </div>
            )}

            <Input
              label="Full Name"
              icon={<User className="w-4 h-4" />}
              placeholder="Enter your full name"
              value={form.fullName}
              maxLength={120}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              error={errors.fullName}
            />

            <Input
              label="Email Address"
              type="email"
              icon={<Mail className="w-4 h-4" />}
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={errors.email}
            />

            <Input
              label="Phone Number"
              icon={<Phone className="w-4 h-4" />}
              placeholder="10-digit mobile number"
              value={form.phone}
              maxLength={32}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              error={errors.phone}
            />

            {isTechnician && (
              <div className="p-4 rounded-2xl bg-white border border-border space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-electric block">
                  Technician Verification Details
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Years of Experience"
                    type="number"
                    min={0}
                    max={40}
                    icon={<Briefcase className="w-4 h-4" />}
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                  />
                  <Input
                    label="Service Radius (km)"
                    type="number"
                    min={1}
                    max={50}
                    icon={<MapPin className="w-4 h-4" />}
                    value={form.serviceRadiusKm}
                    onChange={(e) => setForm({ ...form, serviceRadiusKm: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="certifications" className="block text-sm font-medium text-charcoal">
                    Appliance Specialties & Certifications
                  </label>
                  <textarea
                    id="certifications"
                    maxLength={1500}
                    rows={2}
                    placeholder="e.g. Split AC installation & gas refill, LG/Samsung washing machine repairs..."
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    className="w-full p-3 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-electric/20 focus:border-electric"
                  />
                  {errors.bio && <p className="text-xs text-error">{errors.bio}</p>}
                </div>
              </div>
            )}

            <Input
              label="Password"
              type="password"
              icon={<Lock className="w-4 h-4" />}
              placeholder="Minimum 8 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              error={errors.password}
            />

            <Input
              label="Confirm Password"
              type="password"
              icon={<Lock className="w-4 h-4" />}
              placeholder="Confirm your password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              error={errors.confirmPassword}
            />

            <Button
              type="submit"
              fullWidth
              size="lg"
              isLoading={isLoading}
              iconRight={<ArrowRight className="w-4 h-4" />}
            >
              {isTechnician ? 'Submit Technician Application' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-6 text-xs text-center text-slate">
            By registering, you agree to our{' '}
            <Link to="/terms" className="text-electric underline underline-offset-2">Terms</Link> and{' '}
            <Link to="/privacy" className="text-electric underline underline-offset-2">Privacy Policy</Link>.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
