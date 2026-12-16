import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Wrench, Mail, ArrowLeft, CheckCircle2, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { supabase, isDemo, isSupabaseConfigured } from '@/lib/supabase';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      if (!isDemo && !isSupabaseConfigured()) throw new Error('Unavailable');
      if (isSupabaseConfigured()) {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/reset-password`,
        });
        if (resetError) {
          setError(resetError.message);
          setIsLoading(false);
          return;
        }
      }
      setSent(true);
    } catch {
      setError('Unable to process password reset request right now.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl border border-border p-8 shadow-xs"
      >
        <Link to="/" className="inline-flex items-center gap-2 mb-6">
          <div className="w-8 h-8 bg-electric rounded-lg flex items-center justify-center">
            <Wrench className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-extrabold font-heading text-midnight tracking-tight">
            Fix<span className="text-electric">Now</span>
          </span>
        </Link>

        {sent ? (
          <div className="text-center space-y-4 py-4">
            <div className="w-14 h-14 rounded-2xl bg-mint/15 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-mint" />
            </div>
            <h1 className="text-xl font-bold text-charcoal font-heading">{isDemo ? 'Demo reset complete' : 'Check Your Inbox'}</h1>
            <p className="text-sm text-slate leading-relaxed">
              {isDemo ? 'Demo mode does not send emails.' : 'If an account exists, check your email for a recovery link.'}
            </p>
            <Link to="/auth/login" className="block pt-2">
              <Button fullWidth>Return to Sign In</Button>
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-charcoal font-heading">Reset Password</h1>
            <p className="text-sm text-slate mt-1.5">
              Enter the email linked to your FixNow account and we will send recovery instructions.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-error/10 border border-error/20 text-xs text-error">
                  {error}
                </div>
              )}

              <Input
                label="Email Address"
                type="email"
                icon={<Mail className="w-4 h-4" />}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <Button
                type="submit"
                fullWidth
                size="lg"
                isLoading={isLoading}
                icon={<Send className="w-4 h-4" />}
              >
                Send Recovery Link
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Link
                to="/auth/login"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate hover:text-charcoal"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
