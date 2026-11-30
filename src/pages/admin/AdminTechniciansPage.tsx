import { UserCheck, Star, ShieldCheck } from 'lucide-react';
import { useDataStore } from '@/stores/dataStore';

export default function AdminTechniciansPage() {
  const { technicians } = useDataStore();

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Technician Network
        </h1>
        <p className="text-sm text-slate mt-1">
          Registered and active service providers, ratings, and job fulfillment history.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory border-b border-border text-slate">
              <tr>
                <th className="p-4">Technician</th>
                <th className="p-4">Experience</th>
                <th className="p-4">Rating</th>
                <th className="p-4">Total Jobs</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Online</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {technicians.map((t) => (
                <tr key={t.id} className="hover:bg-ivory/50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={t.profile?.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
                        alt={t.profile?.full_name}
                        className="w-9 h-9 rounded-xl object-cover border border-border"
                      />
                      <div>
                        <span className="font-bold text-charcoal block">{t.profile?.full_name}</span>
                        <span className="text-slate text-[11px]">{t.profile?.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-slate">{t.experience_years} Years</td>
                  <td className="p-4 font-bold text-charcoal">★ {t.rating_avg}</td>
                  <td className="p-4 font-mono font-bold text-charcoal">{t.total_jobs}</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                        t.approval_status === 'approved'
                          ? 'bg-mint/15 text-success'
                          : 'bg-warning/20 text-warning'
                      }`}
                    >
                      {t.approval_status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <span
                      className={`inline-block w-2.5 h-2.5 rounded-full ${
                        t.is_online ? 'bg-mint animate-pulse' : 'bg-slate'
                      }`}
                      title={t.is_online ? 'Online' : 'Offline'}
                    />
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
