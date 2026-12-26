import { useCurrentTechnician } from './useCurrentTechnician';
import { MapPin, Clock, BellRing } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDataStore } from '@/stores/dataStore';

export default function NewRequestsPage() {
  const { bookings, acceptBooking } = useDataStore();
  const currentTech = useCurrentTechnician();

  if (currentTech?.approval_status !== 'approved') {
    return <p role="status">An approved technician profile is required to take jobs.</p>;
  }

  const pendingRequests = bookings.filter(
    (b) => b.status === 'finding_technician' || b.status === 'pending'
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading flex items-center gap-2">
          <BellRing className="w-6 h-6 text-electric" />
          Available Customer Requests
        </h1>
        <p className="text-sm text-slate mt-1">
          Real-time appliance repair opportunities broadcast in your service coverage radius.
        </p>
      </div>

      {pendingRequests.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white border border-border text-center text-slate text-sm">
          No pending booking broadcasts right now. Check back shortly as new customer requests come in!
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {pendingRequests.map((req) => (
            <div
              key={req.id}
              className="p-6 rounded-3xl bg-white border-2 border-electric/25 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate">
                  {req.booking_ref}
                </span>
                <span className="text-xs font-mono font-bold text-electric">
                  Inspection: ₹{req.inspection_fee}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-base text-charcoal font-heading">
                  {req.service?.name}
                </h3>
                <p className="text-xs text-slate mt-1">{req.problem_description}</p>
              </div>

              <div className="space-y-1 text-xs text-slate">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate" />
                  <span>{req.address?.address_line1}, {req.address?.city}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate" />
                  <span>Preferred: {req.preferred_date} ({req.preferred_time_slot})</span>
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <Button
                  fullWidth
                  size="md"
                  onClick={() => acceptBooking(req.id, currentTech.id)}
                >
                  Accept Booking
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
