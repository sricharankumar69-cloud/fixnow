import { Initials } from '@/components/ui/Initials';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wrench,
  Clock,
  MapPin,
  ShieldCheck,
  Phone,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  Star,
  FileText,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useDataStore } from '@/stores/dataStore';
import { BOOKING_STATUSES } from '@/lib/constants';
import type { BookingStatus } from '@/types/database';

const TIMELINE_STEPS: { status: BookingStatus; label: string }[] = [
  { status: 'pending', label: 'Request Received' },
  { status: 'finding_technician', label: 'Finding Technician' },
  { status: 'technician_assigned', label: 'Technician Assigned' },
  { status: 'technician_on_way', label: 'On The Way' },
  { status: 'technician_arrived', label: 'Arrived at Site' },
  { status: 'inspection_started', label: 'Inspection Started' },
  { status: 'estimate_submitted', label: 'Estimate Submitted' },
  { status: 'estimate_approved', label: 'Estimate Approved' },
  { status: 'repair_in_progress', label: 'Repair In Progress' },
  { status: 'completed', label: 'Completed' },
];

export default function MyBookingsPage() {
  const {
    bookings,
    estimates,
    payments,
    reviews,
    approveEstimate,
    rejectEstimate,
    processPayment,
    submitReview,
  } = useDataStore();

  const [selectedId, setSelectedId] = useState(bookings[0]?.id);
  const selectedBooking = bookings.find(booking => booking.id === selectedId) ?? bookings[0];

  // Modals
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [ratingVal, setRatingVal] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const payment = payments.find(item => item.booking_id === selectedBooking?.id &&
    item.payment_type === 'repair' && item.payment_status === 'completed');
  const reviewed = reviews.some(item => item.booking_id === selectedBooking?.id);

  const activeEstimate = selectedBooking ? estimates[selectedBooking.id] : null;

  const currentStepIndex = selectedBooking
    ? TIMELINE_STEPS.findIndex((s) => s.status === selectedBooking.status)
    : 0;

  const handlePay = (method: 'online' | 'cash') => {
    if (!selectedBooking) return;
    setPaymentProcessing(true);
    setTimeout(() => {
      processPayment(selectedBooking.id, 'repair', method);
      setPaymentProcessing(false);
    }, 1000);
  };

  const handleReviewSubmit = () => {
    if (!selectedBooking || !selectedBooking.technician_id) return;
    submitReview(selectedBooking.id, selectedBooking.technician_id, ratingVal, reviewComment);
    setShowReviewModal(false);
    setReviewComment('');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          My Service Bookings
        </h1>
        <p className="text-sm text-slate mt-1">
          Track live technician arrival, inspect diagnostic estimates, and view digital invoices.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Bookings List (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate px-1">
            All Bookings ({bookings.length})
          </h2>

          <div className="space-y-3">
            {bookings.map((bk) => {
              const isSelected = selectedBooking?.id === bk.id;
              const statusCfg = BOOKING_STATUSES[bk.status] || {
                label: bk.status,
                color: '#2563EB',
              };

              return (
                <button
                  type="button"
                  aria-pressed={isSelected}
                  key={bk.id}
                  onClick={() => setSelectedId(bk.id)}
                  className={`w-full text-left p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-electric bg-white shadow-md'
                      : 'border-border bg-white hover:border-slate/40'
                  }`}
                >
                  <span className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-charcoal">
                      {bk.booking_ref}
                    </span>
                    <span
                      className="text-xs text-charcoal font-bold px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: `${statusCfg.color}15` }}
                    >
                      {statusCfg.label}
                    </span>
                  </span>

                  <span className="block font-bold text-sm text-charcoal">{bk.service?.name}</span>
                  <span className="block text-xs text-slate mt-1">
                    Scheduled: {bk.preferred_date} • {bk.preferred_time_slot}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Booking Details & Live Interactive Timeline (8 cols) */}
        <div className="lg:col-span-8">
          {selectedBooking ? (
            <div className="bg-white rounded-3xl p-6 lg:p-8 border border-border shadow-xs space-y-8">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate">
                      REF: {selectedBooking.booking_ref}
                    </span>
                    <span className="text-xs bg-electric/10 text-electric font-semibold px-2 py-0.5 rounded">
                      {selectedBooking.service?.category?.name || 'Appliance'}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-charcoal font-heading mt-1">
                    {selectedBooking.service?.name}
                  </h2>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate block">Initial Fee</span>
                  <span className="text-lg font-mono font-extrabold text-charcoal">
                    ₹{selectedBooking.inspection_fee}
                  </span>
                </div>
              </div>

              {/* Technician Info */}
              {selectedBooking.technician ? (
                <div className="p-4 rounded-2xl bg-ivory border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <Initials name={selectedBooking.technician.profile?.full_name} />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm text-charcoal">
                          {selectedBooking.technician.profile?.full_name}
                        </span>
                        <ShieldCheck className="w-4 h-4 text-electric" />
                      </div>
                      <p className="text-xs text-slate">
                        ★ {selectedBooking.technician.rating_avg} ({selectedBooking.technician.total_reviews} reviews) • {selectedBooking.technician.experience_years} years experience
                      </p>
                    </div>
                  </div>

                  <a
                    href={`tel:${selectedBooking.technician.profile?.phone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-border text-xs font-bold text-charcoal hover:border-electric transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-electric" />
                    Call Technician
                  </a>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-electric/5 border border-electric/15 text-xs text-electric flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-electric animate-ping" />
                  Broadcasting booking request to verified technicians in your area...
                </div>
              )}

              {/* Live Timeline Tracker */}
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-charcoal font-heading">
                  Booking Progress Tracker
                </h3>

                <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const isDone = idx <= currentStepIndex;
                    const isCurrent = idx === currentStepIndex;

                    return (
                      <div key={step.status} className="relative flex items-center gap-3">
                        <div
                          className={`absolute -left-6 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            isDone
                              ? 'bg-mint text-white ring-4 ring-mint/20'
                              : 'bg-white border-2 border-border text-slate'
                          }`}
                        >
                          {isDone ? '✓' : idx + 1}
                        </div>
                        <span
                          className={`text-xs ${
                            isCurrent
                              ? 'font-extrabold text-electric'
                              : isDone
                              ? 'font-medium text-charcoal'
                              : 'text-slate'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Estimate Review Section if estimate submitted */}
              {activeEstimate && (
                <div className="p-5 rounded-2xl bg-ivory border-2 border-warning/30 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-warning" />
                      <h4 className="font-bold text-sm text-charcoal">
                        Technician Repair Estimate
                      </h4>
                    </div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-warning/20 text-amber-900">
                      Status: {activeEstimate.status.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-xs text-slate">
                    <strong>Diagnosis:</strong> {activeEstimate.diagnosis}
                  </p>

                  {/* Estimate Items */}
                  {activeEstimate.items && activeEstimate.items.length > 0 && (
                    <div className="border border-border rounded-xl bg-white overflow-hidden text-xs">
                      <table className="w-full text-left">
                        <thead className="bg-ivory border-b border-border text-slate">
                          <tr>
                            <th className="p-2.5">Item</th>
                            <th className="p-2.5">Type</th>
                            <th className="p-2.5 text-right">Price</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activeEstimate.items.map((item) => (
                            <tr key={item.id} className="border-b border-border/50">
                              <td className="p-2.5 text-charcoal font-medium">{item.description}</td>
                              <td className="p-2.5 text-slate uppercase text-[10px]">{item.item_type}</td>
                              <td className="p-2.5 text-right font-mono font-bold text-charcoal">
                                ₹{item.total_price}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-ivory font-bold">
                          <tr>
                            <td colSpan={2} className="p-2.5 text-charcoal">Total Amount</td>
                            <td className="p-2.5 text-right font-mono text-electric">
                              ₹{activeEstimate.total_amount}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}

                  {selectedBooking.status === 'estimate_submitted' && activeEstimate.status === 'pending' && (
                    <div className="flex gap-3 pt-2">
                      <Button
                        size="sm"
                        variant="mint"
                        onClick={() => approveEstimate(selectedBooking.id)}
                      >
                        Approve Estimate
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => rejectEstimate(selectedBooking.id)}
                      >
                        Reject Estimate
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Payment Section */}
              {(selectedBooking.status === 'repair_in_progress' ||
                selectedBooking.status === 'completed') && (
                <div className="p-5 rounded-2xl bg-white border border-border space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-charcoal flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-electric" />
                      Payment & Digital Invoice
                    </h4>
                    {payment && (
                      <span className="text-xs bg-mint/15 text-success font-bold px-2 py-0.5 rounded">
                        Demo payment recorded
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate">
                    {payment ? 'Amount paid' : 'Repair amount'}{' '}
                    <strong className="text-charcoal font-mono text-sm">
                      {payment || activeEstimate ? '₹' + (payment?.amount ?? activeEstimate?.total_amount) : 'Unavailable'}
                    </strong>
                  </p>

                  {!payment && selectedBooking.status !== 'completed' && (
                    <div className="flex gap-3">
                      <Button
                        size="sm"
                        isLoading={paymentProcessing}
                        onClick={() => handlePay('online')}
                      >
                        Simulate online payment
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={paymentProcessing}
                        onClick={() => handlePay('cash')}
                      >
                        Simulate cash payment
                      </Button>
                    </div>
                  )}

                  {selectedBooking.status === 'completed' && !reviewed && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowReviewModal(true)}
                      icon={<Star className="w-4 h-4 text-warning" />}
                    >
                      Rate & Review Technician
                    </Button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 text-center border border-border text-slate">
              Select a booking to view its real-time tracking timeline.
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      <Modal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        title="Rate Your Technician"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate">
            How was your repair experience with {selectedBooking?.technician?.profile?.full_name}?
          </p>

          <div className="flex gap-2 justify-center py-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                aria-label={`${star} stars`}
                aria-pressed={star === ratingVal}
                type="button"
                onClick={() => setRatingVal(star)}
                className="text-2xl transition-transform hover:scale-110"
              >
                <Star
                  className={`w-8 h-8 ${
                    star <= ratingVal
                      ? 'text-warning fill-warning'
                      : 'text-border'
                  }`}
                />
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            aria-label="Review feedback"
            placeholder="Write your feedback..."
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            className="w-full p-3 rounded-xl border border-border text-xs focus:outline-none focus:border-electric"
          />

          <Button fullWidth onClick={handleReviewSubmit}>
            Submit Review
          </Button>
        </div>
      </Modal>
    </div>
  );
}
