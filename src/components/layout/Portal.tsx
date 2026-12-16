import { useEffect, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { isDemo, supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import type { Profile, UserRole } from '@/types/database';
import CustomerSettingsPage from '@/pages/customer/CustomerSettingsPage';

export default function Portal({ role, children }: { role: UserRole; children: ReactNode }) {
  const { user, isLoading } = useAuthStore();
  const location = useLocation();
  if (isLoading) return <p role="status">Checking your account…</p>;
  if (!user?.is_active) {
    return <Navigate replace to="/auth/login" state={{ from: location.pathname + location.search }} />;
  }
  if (user.role !== role) return <Navigate replace to={'/' + user.role} />;
  if (isDemo) return children;
  return <Account key={user.id} user={user} />;
}

// The existing dashboards use sample records. Keep them separate from verified accounts.
function Account({ user }: { user: Profile }) {
  const signOut = useAuthStore(state => state.signOut);
  const [rows, setRows] = useState<{ booking_ref: string; status: string }[]>([]);
  const [message, setMessage] = useState('Loading bookings…');
  useEffect(() => {
    let active = true;
    async function loadBookings() {
      const { data, error } = await supabase.from('bookings').select('booking_ref,status')
        .order('created_at', { ascending: false }).limit(20);
      if (!active) return;
      if (error) {
        setMessage('Unable to load bookings. Please try again later.');
        return;
      }
      setRows(data);
      setMessage(data.length ? '' : 'No bookings to display.');
    }
    void loadBookings();
    return () => { active = false; };
  }, []);
  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
      <h1>{user.full_name}</h1>
      <button onClick={() => void signOut()}>Sign Out</button>
      <h2>Recent bookings</h2>
      <p role="status">{message}</p>
      <ul>{rows.map(row => <li key={row.booking_ref}>{row.booking_ref} · {row.status}</li>)}</ul>
      <p>Booking changes and payments are currently unavailable.</p>
      {user.role === 'customer' && <CustomerSettingsPage />}
    </main>
  );
}
