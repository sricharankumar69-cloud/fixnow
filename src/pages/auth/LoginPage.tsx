import { Paint, Product, Scene } from '@/components/repair/Art';
import { catalog, categorySlug, supported } from '@/components/repair/model';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Mail, Lock, ArrowRight, UserCheck, ShieldCheck, HardHat } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/stores/authStore';
import { isDemo } from '@/lib/supabase';
import type { UserRole } from '@/types/database';
import { ConfirmEmail } from './ConfirmEmail';

const copyrightYear = new Date().getFullYear();

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signIn, loginAsDemo } = useAuthStore();
  const navigate = useNavigate();

  const { state } = useLocation();
  const requested = typeof state?.from === 'string' && state.from.startsWith('/customer/book?')
    ? new URLSearchParams(state.from.split('?')[1]).get('category') : null;
  const device = supported.find(item => categorySlug(item) === requested);
  const openPortal = (role: UserRole) => {
    const from = state?.from;
    const root = '/' + role;
    const resume = typeof from === 'string' && from.startsWith(root + '/');
    navigate(resume ? from : root, { replace: true });
  };

  const handleDemoLogin = (role: UserRole) => {
    loginAsDemo(role);
    openPortal(role);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    setError('');
    const { error: signInError, role, needsConfirmation } = await signIn(email, password)
      .catch(() => ({ error: 'Unable to connect. Please try again.', role: undefined, needsConfirmation: false }));
    setIsLoading(false);
    setPendingEmail(needsConfirmation ? email.trim() : '');

    if (signInError) {
      setError(signInError);
    } else if (role) {
      openPortal(role);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Left branding panel */}
      <Paint />
      <div className="hidden lg:flex lg:w-5/12 bg-[#e2f0ff] relative flex-col justify-between p-10">
        <div className="relative">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="" width="38" height="38" />
            <span className="text-xl font-extrabold font-heading text-midnight tracking-tight">
              Fix<span className="text-electric">Now</span>
            </span>
          </Link>
        </div>
        <div className="fixnow auth-art"><Scene /></div>
        <div className="relative">
          <h2 className="text-3xl font-bold text-midnight font-heading leading-tight">
            Welcome Back
          </h2>
          <p className="mt-3 text-slate text-sm leading-relaxed">
            Sign in to access your dashboard, manage bookings, and keep your appliances running smoothly.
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

          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-charcoal font-heading">Sign In</h1>
              {device && <p className="text-sm text-slate mt-1">Continue with {catalog[device].name.toLowerCase()}{device !== 'electric' && ' repair'}</p>}
            </div>
            {device && <div className="fixnow w-24 shrink-0 !bg-transparent"><Product device={device} animate /></div>}
          </div>
          <p className="text-sm text-slate mt-1.5">
            Don't have an account?{' '}
            <Link to="/auth/register" className="text-electric font-medium hover:underline">Create one</Link>
          </p>

          {isDemo && (
          <div className="mt-6 p-4 rounded-xl bg-electric/5 border border-electric/15">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-electric">Demo access</span>
              <span className="text-[11px] text-slate">1-Click Sign In</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDemoLogin('customer')}
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-white border border-border hover:border-electric text-xs font-medium text-charcoal shadow-xs transition-colors"
              >
                <UserCheck className="w-3.5 h-3.5 text-electric" />
                Customer
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('technician')}
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-white border border-border hover:border-mint text-xs font-medium text-charcoal shadow-xs transition-colors"
              >
                <HardHat className="w-3.5 h-3.5 text-mint" />
                Technician
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('admin')}
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-white border border-border hover:border-midnight text-xs font-medium text-charcoal shadow-xs transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-midnight" />
                Admin
              </button>
            </div>
          </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {pendingEmail && pendingEmail === email.trim() && <ConfirmEmail email={pendingEmail} />}
            {error && (
              <motion.div
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl bg-error/10 border border-error/20 text-sm text-error"
              >
                {error}
              </motion.div>
            )}

            <Input
              label="Email Address"
              type="email"
              icon={<Mail className="w-4 h-4" />}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setPendingEmail(''); setError(''); }}
            />

            <Input
              label="Password"
              type="password"
              icon={<Lock className="w-4 h-4" />}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-border text-electric focus:ring-electric" />
                <span className="text-sm text-slate">Remember me</span>
              </label>
              <Link to="/auth/forgot-password" className="text-sm text-electric font-medium hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              fullWidth
              size="lg"
              isLoading={isLoading}
              iconRight={<ArrowRight className="w-4 h-4" />}
            >
              Sign In
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-border text-center">
            <p className="text-sm text-slate">
              Want to join as a technician?{' '}
              <Link to="/auth/register?role=technician" className="text-electric font-medium hover:underline">
                Register here
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
