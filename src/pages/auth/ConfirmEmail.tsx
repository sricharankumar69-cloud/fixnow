import { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { resendConfirmation } from '@/stores/authStore';

export function ConfirmEmail({ email, role = 'customer' }: { email: string; role?: 'customer' | 'technician' }) {
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => setWaiting(false), 60_000);
    return () => window.clearTimeout(timer);
  }, [waiting]);

  async function resend() {
    if (busy || waiting) return;
    setBusy(true);
    const { error } = await resendConfirmation(email, role)
      .catch(() => ({ error: 'Unable to connect. Please try again.' }));
    setBusy(false);
    setWaiting(true);
    setMessage(error || 'Request received. Use the newest confirmation link in your inbox.');
  }

  return (
    <div className="rounded-2xl border border-electric/15 bg-electric/5 p-4 text-left text-sm text-midnight">
      <div role="status">
        <p className="flex items-center gap-2 font-heading font-bold">
          <Mail size={18} aria-hidden="true" /> Confirm your email before signing in
        </p>
        <p className="mt-2 break-words">Open the FixNow confirmation link sent to <strong>{email}</strong>. Check your spam folder too.</p>
        {role === 'technician' && <p className="mt-2">An administrator must also approve your application before you can accept jobs.</p>}
      </div>
      <Button type="button" variant="outline" className="mt-3 bg-white" fullWidth
        disabled={waiting} isLoading={busy} onClick={resend}>
        {waiting ? 'Resend available in a minute' : 'Resend confirmation email'}
      </Button>
      <p className="mt-2" role="status">{message}</p>
    </div>
  );
}
