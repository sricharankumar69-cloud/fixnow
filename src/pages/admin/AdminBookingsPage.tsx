import { useState } from 'react';
import { ClipboardList, Search, Filter } from 'lucide-react';
import { useDataStore } from '@/stores/dataStore';
import { BOOKING_STATUSES } from '@/lib/constants';

export default function AdminBookingsPage() {
  const { bookings } = useDataStore();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filteredBookings = bookings.filter((b) => {
    const matchesFilter = filter === 'all' || b.status === filter;
    const matchesSearch =
      b.booking_ref.toLowerCase().includes(search.toLowerCase()) ||
      b.service?.name.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal font-heading">
            All Marketplace Bookings
          </h1>
          <p className="text-sm text-slate mt-1">
            Audit live, assigned, in-progress, and settled service orders across the platform.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            aria-label="Search by reference or appliance"
            type="text"
            placeholder="Search by booking reference or appliance..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-white text-xs focus:outline-none focus:border-electric"
          />
        </div>

        <select
          aria-label="Booking status"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="p-2.5 rounded-xl border border-border bg-white text-xs font-semibold text-charcoal"
        >
          <option value="all">All Statuses ({bookings.length})</option>
          <option value="finding_technician">Finding Tech</option>
          <option value="technician_assigned">Assigned</option>
          <option value="repair_in_progress">Repair In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="bg-white rounded-3xl border border-border overflow-hidden">
        <div className="overflow-x-auto focus-visible:outline-offset-[-3px]" tabIndex={0} role="region" aria-label="Bookings">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory border-b border-border text-slate">
              <tr>
                <th className="p-4">Reference</th>
                <th className="p-4">Service</th>
                <th className="p-4">Technician</th>
                <th className="p-4">Schedule</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredBookings.map((b) => {
                const statusCfg = BOOKING_STATUSES[b.status] || {
                  label: b.status,
                  color: '#2563EB',
                };
                return (
                  <tr key={b.id} className="hover:bg-ivory/50">
                    <td className="p-4 font-mono font-bold text-charcoal">{b.booking_ref}</td>
                    <td className="p-4 font-semibold text-charcoal">{b.service?.name}</td>
                    <td className="p-4 text-slate">
                      {b.technician?.profile?.full_name || (
                        <span className="text-amber-900">Unassigned</span>
                      )}
                    </td>
                    <td className="p-4 text-slate">{b.preferred_date}</td>
                    <td className="p-4">
                      <span
                        className="px-2.5 py-0.5 rounded-full font-bold text-xs text-charcoal"
                        style={{
                          backgroundColor: `${statusCfg.color}15`,
                        }}
                      >
                        {statusCfg.label}
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono font-bold text-charcoal">
                      ₹{b.inspection_fee}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
