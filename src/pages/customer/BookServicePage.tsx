import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Snowflake,
  Thermometer,
  WashingMachine,
  Monitor,
  Microwave,
  Flame,
  Droplets,
  Zap,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  Upload,
  AlertCircle,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDataStore } from '@/stores/dataStore';
import { InstantInspection, useVisitTime } from '@/components/repair/InstantInspection';
import { TIME_SLOTS } from '@/lib/constants';

const categoryIcons: Record<string, React.FC<{ className?: string }>> = {
  Snowflake,
  Thermometer,
  WashingMachine,
  Monitor,
  Microwave,
  Flame,
  Droplets,
  Zap,
};

const STEPS = [
  'Select Appliance',
  'Choose Service',
  'Problem Details',
  'Address',
  'Date & Time',
  'Review',
];

export default function BookServicePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { categories, services, addresses, createBooking, addAddress } = useDataStore();

  const initialCatSlug = searchParams.get('category');
  const initialLocation = searchParams.get('location') || '';
  const matchedCat = initialCatSlug ? categories.find((c) => c.slug === initialCatSlug) : null;
  const defaultCatId = matchedCat?.id || 'cat-1';
  const defaultServiceId =
    services.find((s) => s.category_id === defaultCatId)?.id || 'srv-1';

  const [currentStep, setCurrentStep] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>(defaultCatId);
  const [selectedService, setSelectedService] = useState<string>(defaultServiceId);
  const [problemDescription, setProblemDescription] = useState<string>('');
  const [problemImages, setProblemImages] = useState<string[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(addresses[0]?.id || '');
  const { when: preferredDate, slot: preferredTimeSlot, date: setPreferredDate,
    time: setPreferredTimeSlot, instant, toggle } = useVisitTime();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState<string | null>(null);

  // Address creation sub-form
  const [showNewAddress, setShowNewAddress] = useState(Boolean(initialLocation));
  const [newAddressLine, setNewAddressLine] = useState(initialLocation);
  const [newCity, setNewCity] = useState('Bengaluru');
  const [newPincode, setNewPincode] = useState('560038');

  useEffect(() => {
    if (matchedCat) {
      setSelectedCategory(matchedCat.id);
      const srv = services.find((s) => s.category_id === matchedCat.id);
      if (srv) setSelectedService(srv.id);
    }
  }, [matchedCat, services]);

  const filteredServices = services.filter((s) => s.category_id === selectedCategory);
  const activeServiceObj = services.find((s) => s.id === selectedService);
  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);
  const activeAddressObj = addresses.find((a) => a.id === selectedAddressId);

  const handleCreateNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddressLine.trim()) return;
    addAddress({
      customer_id: 'demo-customer-uuid-1',
      label: 'New Address',
      address_line1: newAddressLine,
      address_line2: null,
      city: newCity,
      state: 'Karnataka',
      pincode: newPincode,
      latitude: 12.9716,
      longitude: 77.5946,
      is_default: false,
    });
    setShowNewAddress(false);
    setNewAddressLine('');
  };

  const handleConfirmBooking = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      const newBookingId = createBooking({
        serviceId: selectedService,
        addressId: selectedAddressId || addresses[0]?.id || 'addr-1',
        problemDescription: problemDescription || 'Inspection requested for repair issues.',
        preferredDate,
        preferredTimeSlot,
        problemImages,
      });
      setIsSubmitting(false);
      setBookingConfirmed(newBookingId);
    }, 700);
  };

  // Confirmation View
  if (bookingConfirmed) {
    return (
      <div className="max-w-xl mx-auto py-12 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="bg-white rounded-3xl p-8 border border-border shadow-xl space-y-6"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-20 h-20 rounded-full bg-mint/15 mx-auto flex items-center justify-center text-mint"
          >
            <CheckCircle2 className="w-12 h-12" />
          </motion.div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold font-heading text-charcoal">
              Booking Confirmed!
            </h2>
            <p className="text-sm text-slate">
              Your service request has been received and broadcast to nearby verified technicians.
            </p>
          </div>

          <div className="bg-ivory rounded-2xl p-4 text-left border border-border space-y-2 text-xs">
            <div className="flex justify-between font-semibold text-charcoal">
              <span>Appliance:</span>
              <span>{activeCategoryObj?.name}</span>
            </div>
            <div className="flex justify-between text-slate">
              <span>Service:</span>
              <span className="font-medium text-charcoal">{activeServiceObj?.name}</span>
            </div>
            <div className="flex justify-between text-slate">
              <span>Scheduled Date:</span>
              <span className="font-medium text-charcoal">{preferredDate} ({preferredTimeSlot})</span>
            </div>
            <div className="flex justify-between text-slate">
              <span>Inspection Fee:</span>
              <span className="font-bold text-electric">₹{activeServiceObj?.base_inspection_fee} (Pay on visit)</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              fullWidth
              size="lg"
              onClick={() => navigate('/customer/bookings')}
            >
              Track Live Booking
            </Button>
            <Button
              variant="outline"
              fullWidth
              size="lg"
              onClick={() => navigate('/customer')}
            >
              Back to Overview
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Step Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Book an Appliance Repair
        </h1>
        <p className="text-sm text-slate mt-1">
          Complete the following steps to request a verified local technician.
        </p>

        {/* Multi-step progress bar */}
        <div className="mt-6 flex items-center justify-between relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-border -translate-y-1/2 -z-0" />
          <motion.div
            className="absolute top-1/2 left-0 h-1 bg-electric -translate-y-1/2 -z-0"
            animate={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
            transition={{ duration: 0.3 }}
          />

          {STEPS.map((stepLabel, idx) => {
            const isCompleted = idx < currentStep;
            const isCurrent = idx === currentStep;
            return (
              <div key={stepLabel} className="flex flex-col items-center z-10">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                    isCompleted
                      ? 'bg-success text-white'
                      : isCurrent
                      ? 'bg-electric text-white ring-4 ring-electric/20'
                      : 'bg-white border-2 border-border text-slate'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : idx + 1}
                </div>
                <span
                  className={`text-[11px] mt-1.5 font-medium hidden sm:block ${
                    isCurrent ? 'text-charcoal font-bold' : 'text-slate'
                  }`}
                >
                  {stepLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Container with AnimatePresence */}
      <div className="bg-white rounded-3xl p-6 lg:p-8 border border-border shadow-xs">
        <AnimatePresence mode="wait">
          {/* STEP 1: Select Appliance */}
          {currentStep === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-bold text-charcoal font-heading">
                  Which appliance needs repair?
                </h3>
                <p className="text-xs text-slate mt-1">Select an appliance category below.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {categories.map((cat) => {
                  const Icon = categoryIcons[cat.icon] || Snowflake;
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <motion.button
                      type="button"
                      aria-pressed={isSelected}
                      key={cat.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        const firstSrv = services.find((s) => s.category_id === cat.id);
                        if (firstSrv) setSelectedService(firstSrv.id);
                      }}
                      className={`w-full p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col items-center text-center ${
                        isSelected
                          ? 'border-electric bg-electric/5 shadow-xs'
                          : 'border-border hover:border-slate/40 bg-white'
                      }`}
                    >
                      <span
                        className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
                          isSelected ? 'bg-electric text-white' : 'bg-ivory text-charcoal'
                        }`}
                      >
                        <Icon className="w-6 h-6" />
                      </span>
                      <span className="text-sm font-semibold text-charcoal">{cat.name}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 2: Choose Service */}
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-bold text-charcoal font-heading">
                  Select the issue or service
                </h3>
                <p className="text-xs text-slate mt-1">
                  Choose the specific symptom for your {activeCategoryObj?.name}.
                </p>
              </div>

              <div className="space-y-3">
                {filteredServices.length === 0 ? (
                  <p className="text-sm text-slate">General Inspection available.</p>
                ) : (
                  filteredServices.map((srv) => {
                    const isSelected = selectedService === srv.id;
                    return (
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        key={srv.id}
                        onClick={() => setSelectedService(srv.id)}
                        className={`w-full text-left p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? 'border-electric bg-electric/5'
                            : 'border-border hover:border-slate/40 bg-white'
                        }`}
                      >
                        <span>
                          <span className="block font-semibold text-sm text-charcoal">{srv.name}</span>
                          <span className="block text-xs text-slate mt-1">{srv.description}</span>
                        </span>
                        <span className="text-right pl-4">
                          <span className="text-xs text-slate block">Inspection</span>
                          <span className="block font-bold text-sm text-electric">
                            ₹{srv.base_inspection_fee}
                          </span>
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}

          {/* STEP 3: Problem Details */}
          {currentStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-bold text-charcoal font-heading">
                  Describe the problem
                </h3>
                <p className="text-xs text-slate mt-1">
                  Help the technician bring the right diagnostic tools and spare parts.
                </p>
              </div>

              <div>
                <label htmlFor="problem-description" className="block text-xs font-semibold text-charcoal mb-2">Problem Description</label>
                <textarea
                  id="problem-description"
                  rows={4}
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  placeholder="e.g. The cooling stops working after 10 minutes, or water is leaking from the back..."
                  className="w-full p-4 rounded-2xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-electric/20 focus:border-electric"
                />
              </div>

              {/* Photo Upload Simulation */}
              <div>
                <p className="block text-xs font-semibold text-charcoal mb-2">Appliance / Error Photos (Optional)</p>
                <button type="button"
                  onClick={() =>
                    setProblemImages([
                      'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=400',
                    ])
                  }
                  className="w-full border-2 border-dashed border-border rounded-2xl p-6 text-center cursor-pointer hover:border-electric transition-colors bg-ivory/50"
                >
                  <Upload className="w-8 h-8 text-slate mx-auto mb-2" />
                  <span className="block text-xs font-semibold text-charcoal">
                    Attach a sample appliance photo
                  </span>
                  <span className="block text-xs text-slate mt-0.5">Demo attachment</span>
                  {problemImages.length > 0 && (
                    <span className="mt-2 inline-block px-2.5 py-1 rounded bg-mint/15 text-success text-[11px] font-semibold">
                      ✓ Sample photo attached
                    </span>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: Address */}
          {currentStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-charcoal font-heading">
                    Service Address
                  </h3>
                  <p className="text-xs text-slate mt-1">
                    Select where the technician should arrive.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowNewAddress(!showNewAddress)}
                >
                  {showNewAddress ? 'Cancel' : '+ Add New Address'}
                </Button>
              </div>

              {showNewAddress && (
                <form
                  onSubmit={handleCreateNewAddress}
                  className="p-4 rounded-2xl bg-ivory border border-border space-y-3"
                >
                  <h4 className="text-xs font-bold text-charcoal uppercase">Add New Address</h4>
                  <input
                    type="text"
                    aria-label="Street address, Flat / House No."
                    placeholder="Street address, Flat / House No."
                    value={newAddressLine}
                    onChange={(e) => setNewAddressLine(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-border bg-white text-xs"
                    required
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      aria-label="City"
                      placeholder="City"
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      className="p-2.5 rounded-xl border border-border bg-white text-xs"
                    />
                    <input
                      type="text"
                      aria-label="Pincode"
                      placeholder="Pincode"
                      value={newPincode}
                      onChange={(e) => setNewPincode(e.target.value)}
                      className="p-2.5 rounded-xl border border-border bg-white text-xs"
                    />
                  </div>
                  <Button size="sm" type="submit">
                    Save Address
                  </Button>
                </form>
              )}

              <div className="space-y-3">
                {addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  return (
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`w-full text-left p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'border-electric bg-electric/5'
                          : 'border-border hover:border-slate/40 bg-white'
                      }`}
                    >
                      <MapPin
                        className={`w-5 h-5 shrink-0 mt-0.5 ${
                          isSelected ? 'text-electric' : 'text-slate'
                        }`}
                      />
                      <span className="flex-1">
                        <span className="flex items-center gap-2">
                          <span className="font-bold text-xs text-charcoal">{addr.label}</span>
                          {addr.is_default && (
                            <span className="text-[10px] bg-electric/10 text-electric px-1.5 py-0.5 rounded font-semibold">
                              Default
                            </span>
                          )}
                        </span>
                        <span className="block text-xs text-slate mt-0.5">{addr.address_line1}, {addr.city} - {addr.pincode}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 5: Date & Time */}
          {currentStep === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-bold text-charcoal font-heading">
                  Schedule Date & Time
                </h3>
                <p className="text-xs text-slate mt-1">
                  Choose a convenient time window for technician inspection.
                </p>
              </div>

              <InstantInspection selected={instant} toggle={toggle} />
              <div>
                <label htmlFor="visit-date" className="block text-xs font-semibold text-charcoal mb-2">Preferred Date</label>
                <input
                  id="visit-date"
                  disabled={instant}
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full p-3.5 rounded-2xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-electric/20 focus:border-electric"
                />
              </div>

              <div>
                <p className="block text-xs font-semibold text-charcoal mb-2">Available Time Slots</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {TIME_SLOTS.map((slot) => {
                    const isSelected = preferredTimeSlot === slot;
                    return (
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        key={slot}
                        onClick={() => setPreferredTimeSlot(slot)}
                        className={`w-full p-3 rounded-xl border text-center text-xs font-medium cursor-pointer transition-all ${
                          isSelected
                            ? 'border-electric bg-electric text-white font-bold shadow-xs'
                            : 'border-border bg-ivory text-charcoal hover:border-slate/40'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 6: Review Booking */}
          {currentStep === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-lg font-bold text-charcoal font-heading">
                  Review & Confirm Booking
                </h3>
                <p className="text-xs text-slate mt-1">
                  Verify your service requirements before creating the request.
                </p>
              </div>

              <div className="border border-border rounded-2xl p-5 space-y-4 bg-ivory/50">
                <div className="flex justify-between items-center pb-3 border-b border-border">
                  <span className="text-xs text-slate">Appliance & Service</span>
                  <div className="text-right">
                    <span className="text-xs font-bold text-charcoal block">
                      {activeCategoryObj?.name}
                    </span>
                    <span className="text-xs text-electric font-medium">
                      {activeServiceObj?.name}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center pb-3 border-b border-border">
                  <span className="text-xs text-slate">Schedule</span>
                  <span className="text-xs font-medium text-charcoal">
                    {preferredDate} ({preferredTimeSlot})
                  </span>
                </div>

                <div className="flex justify-between items-start pb-3 border-b border-border">
                  <span className="text-xs text-slate">Service Location</span>
                  <span className="text-xs font-medium text-charcoal text-right max-w-xs">
                    {activeAddressObj?.address_line1}, {activeAddressObj?.city}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <div>
                    <span className="text-xs font-semibold text-charcoal block">
                      Initial Inspection Charge
                    </span>
                    <span className="text-[11px] text-slate">
                      Payable after technician visits your location
                    </span>
                  </div>
                  <span className="text-base font-extrabold text-electric font-mono">
                    ₹{activeServiceObj?.base_inspection_fee}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 rounded-xl bg-mint/10 text-success text-xs">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>FixNow Guarantee: Transparent pricing with no hidden charges.</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
          <Button
            variant="ghost"
            size="md"
            onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
            disabled={currentStep === 0}
            icon={<ArrowLeft className="w-4 h-4" />}
          >
            Back
          </Button>

          {currentStep < STEPS.length - 1 ? (
            <Button
              size="md"
              onClick={() => setCurrentStep((prev) => Math.min(STEPS.length - 1, prev + 1))}
              iconRight={<ArrowRight className="w-4 h-4" />}
            >
              Continue
            </Button>
          ) : (
            <Button
              size="lg"
              variant="mint"
              isLoading={isSubmitting}
              onClick={handleConfirmBooking}
              iconRight={<CheckCircle2 className="w-5 h-5" />}
            >
              Confirm Booking
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
