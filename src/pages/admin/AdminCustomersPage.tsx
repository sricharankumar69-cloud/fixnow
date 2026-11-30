import { Users, Mail, Phone, Calendar } from 'lucide-react';
import { DEMO_PROFILES } from '@/stores/authStore';

export default function AdminCustomersPage() {
  const customers = [
    DEMO_PROFILES.customer,
    {
      id: 'cust-2',
      email: 'priya.sharma@example.com',
      full_name: 'Priya Sharma',
      phone: '+91 99887 76655',
      avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      role: 'customer' as const,
      is_active: true,
      created_at: new Date(Date.now() - 86400000 * 15).toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'cust-3',
      email: 'suresh.menon@example.com',
      full_name: 'Suresh Menon',
      phone: '+91 98711 22334',
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      role: 'customer' as const,
      is_active: true,
      created_at: new Date(Date.now() - 86400000 * 30).toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Customer Directory
        </h1>
        <p className="text-sm text-slate mt-1">
          Registered homeowners and property managers on FixNow.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory border-b border-border text-slate">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Joined Date</th>
                <th className="p-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-ivory/50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={c.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                        alt={c.full_name}
                        className="w-8 h-8 rounded-full object-cover border border-border"
                      />
                      <span className="font-bold text-charcoal">{c.full_name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-slate">{c.email}</td>
                  <td className="p-4 text-slate">{c.phone || 'N/A'}</td>
                  <td className="p-4 text-slate">{new Date(c.created_at).toLocaleDateString()}</td>
                  <td className="p-4 text-right">
                    <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-mint/15 text-success">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
