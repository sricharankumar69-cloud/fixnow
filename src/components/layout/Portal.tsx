import { type ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { isDemo } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import type { Profile, UserRole } from '@/types/database';
import { Operations } from '@/components/repair/OperationsDashboard';
import { useOperations } from '@/components/repair/operations';
import { Paint } from '@/components/repair/Art';
import AccountServices from '@/pages/customer/AccountServices';
import CustomerSettingsPage from '@/pages/customer/CustomerSettingsPage';

export default function Portal({ role, children }: { role: UserRole; children?: ReactNode }) {
  const { user, isLoading, recovering } = useAuthStore();
  const location = useLocation();
  if (isLoading) return <p role="status">Checking your account…</p>;
  if (recovering) return <Navigate replace to="/auth/reset-password" />;
  if (!user?.is_active) {
    return <Navigate replace to="/auth/login" state={{ from: location.pathname + location.search }} />;
  }
  if (user.role !== role) return <Navigate replace to={'/' + user.role} />;
  if (isDemo) return children;
  return <Account key={user.id} user={user} />;
}

function Account({ user }: { user: Profile }) {
  const signOut = useAuthStore(state => state.signOut);
  const operations = useOperations();
  return (
    <>
      <div className="fixnow">
        <Paint />
        <header>
          <div className="container head">
            <Link className="brand row" to="/"><img src="/favicon.svg" alt="" /><span>Fix<em>Now</em></span></Link>
            <button className="secondary account" onClick={async () => {
              if (!await signOut()) toast.error('Still signed in. Check your connection and retry sign out.')
            }}>Sign Out</button>
          </div>
        </header>
        <main className="container stack">
          {user.role === 'customer' && (
            <AccountServices customerId={user.id} name={user.full_name.split(' ')[0]} refreshBookings={operations.refresh} />
          )}
          <Operations operations={operations} user={user} />
        </main>
      </div>
      {user.role === 'customer' && <div className="mx-auto max-w-3xl p-6"><CustomerSettingsPage /></div>}
    </>
  );
}
