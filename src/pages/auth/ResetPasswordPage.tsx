import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';

export default function ResetPasswordPage() {
  const { isLoading, recovering, signOut } = useAuthStore();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const navigate = useNavigate();

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!recovering || saving) return;
    setSaving(true);
    try {
      if (!changed) {
        const result = await supabase.auth.updateUser({ password });
        if (result.error) {
          setError('Could not update your password. Check the link and password requirements.');
          return;
        }
        setChanged(true);
        setPassword('');
      }
      if (!await signOut()) {
        setError('Password changed, but you are still signed in. Reconnect and retry sign out.');
        return;
      }
      navigate('/auth/login', { replace: true });
    } catch {
      setError('Unable to update the password. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (isLoading) return <p role="status">Checking recovery link…</p>;
  return (
    <main className="max-w-md mx-auto p-6">
      <h1>Reset password</h1>
      {recovering ? (
        <form onSubmit={save}>
          {!changed && <Input label="New password" type="password" autoComplete="new-password"
            required minLength={8} value={password} onChange={e => setPassword(e.target.value)} />}
          {error && <p role="alert">{error}</p>}
          <Button type="submit" isLoading={saving}>{changed ? 'Retry sign out' : 'Update password'}</Button>
        </form>
      ) : (
        <Link to="/auth/forgot-password">Request a new recovery link</Link>
      )}
    </main>
  );
}
