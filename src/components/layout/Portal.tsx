import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { isDemo, supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import type { Booking, Profile, UserRole } from '@/types/database';
import { BOOKING_STATUSES } from '@/lib/constants';
import { Paint } from '@/components/repair/Art';
import AccountServices from '@/pages/customer/AccountServices';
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

// Verified accounts only see database records covered by the current session's policies.
type VisitRow = Pick<Booking, 'booking_ref' | 'status' | 'preferred_date' | 'preferred_time_slot' | 'inspection_fee'>;
const visitDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
});

function Account({ user }: { user: Profile }) {
  const signOut = useAuthStore(state => state.signOut);
  const [rows, setRows] = useState<VisitRow[]>([]);
  const [version, update] = useState(0);
  const refresh = () => update(current => current + 1);
  const [message, setMessage] = useState('Loading bookings…');
  useEffect(() => {
    let active = true;
    async function loadBookings() {
      setMessage('Loading bookings…');
      setRows([]);
      let query = supabase.from('bookings')
        .select('booking_ref,status,preferred_date,preferred_time_slot,inspection_fee');
      if (user.role === 'customer') query = query.eq('customer_id', user.id);
      const { data, error } = await query.order('created_at', { ascending: false }).limit(20);
      if (!active) return;
      if (error) {
        setMessage('Unable to load bookings. Please try again later.');
        return;
      }
      setRows(data);
      setMessage(data.length ? '' : 'No bookings to display.');
    }
    void loadBookings().catch(() => {
      if (active) setMessage('Unable to load bookings. Please try again later.');
    });
    return () => { active = false; };
  }, [user.id, user.role, version]);
  return (
    <>
      <div className="fixnow">
        <Paint />
        <header>
          <div className="container head">
            <Link className="brand row" to="/"><img src="/favicon.svg" alt="" /><span>Fix<em>Now</em></span></Link>
            <button className="secondary account" onClick={() => void signOut()}>Sign Out</button>
          </div>
        </header>
        <main className="container stack">
          {user.role === 'customer'
            ? <AccountServices customerId={user.id} name={user.full_name.split(' ')[0]} refreshBookings={refresh} />
            : <div>
                <p className="kicker">{user.role}</p>
                <h1>{user.full_name}</h1>
              </div>}
          <section className="surface pad stack">
            <div className="row wrap between">
              <h2>Recent bookings</h2>
              <button className="secondary" onClick={refresh}>Refresh bookings</button>
            </div>
            <p role="status">{message}</p>
            <ul>{rows.map(row => <li className="line wrap" key={row.booking_ref}>
              <div className="min-w-0">
                <span className="break-all">{row.booking_ref}</span>
                <p>{visitDate.format(new Date(row.preferred_date))} · {row.preferred_time_slot} IST</p>
                <p>Inspection fee · ₹{row.inspection_fee}</p>
              </div>
              <strong>{BOOKING_STATUSES[row.status]?.label ?? row.status}</strong>
            </li>)}</ul>
            <p>You can view existing bookings here. Changes and payments are unavailable.</p>
          </section>
        </main>
      </div>
      {user.role === 'customer' && <div className="mx-auto max-w-3xl p-6"><CustomerSettingsPage /></div>}
    </>
  );
}
