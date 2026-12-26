import { useCurrentTechnician } from './useCurrentTechnician';
import { useState } from 'react';
import { motion } from 'motion/react';
import {
  MapPin,
  Phone,
  Navigation,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Camera,
  FileText,
  Clock,
  Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useDataStore } from '@/stores/dataStore';
import { estimateTotal } from '@/lib/estimate';

interface EstimateLineItem {
  itemType: 'labour' | 'spare_part';
  description: string;
  quantity: number;
  unitPrice: number;
}

export default function ActiveJobsPage() {
  const { bookings, updateBookingStatus, submitEstimate } = useDataStore();
  const currentTech = useCurrentTechnician();

  const activeJobs = currentTech?.approval_status === 'approved' ? bookings.filter(
    (b) =>
      b.technician_id === currentTech?.id &&
      b.status !== 'completed' &&
      b.status !== 'cancelled'
  ) : [];

  const [selectedId, setSelectedId] = useState(activeJobs[0]?.id);
  const selectedJob = activeJobs.find(job => job.id === selectedId) ?? activeJobs[0];

  // Estimate creation modal state
  const [showEstimateModal, setShowEstimateModal] = useState(false);
  const [diagnosis, setDiagnosis] = useState('');
  const [items, setItems] = useState<EstimateLineItem[]>([
    { itemType: 'labour', description: 'Labour & System Diagnostics', quantity: 1, unitPrice: 350 },
    { itemType: 'spare_part', description: 'Capacitor Replacement', quantity: 1, unitPrice: 450 },
  ]);

  const handleAddItem = () => {
    setItems([
      ...items,
      { itemType: 'spare_part', description: '', quantity: 1, unitPrice: 200 },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleEstimateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTech || !selectedJob || !diagnosis.trim() || totalEstimateAmount === null) return;

    submitEstimate({
      bookingId: selectedJob.id,
      technicianId: currentTech.id,
      diagnosis,
      items,
    });

    setShowEstimateModal(false);
  };

  const totalEstimateAmount = estimateTotal([{ quantity: 1, unitPrice: selectedJob?.inspection_fee ?? 0 }, ...items]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Active Job Operations
        </h1>
        <p className="text-sm text-slate mt-1">
          Perform live job status updates, upload diagnostic estimates, and finalize repairs.
        </p>
      </div>

      {activeJobs.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-border text-slate">
          No active assigned jobs right now. Check New Requests to accept customer bookings!
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Active Job Selector */}
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate px-1">
              Assigned Tasks ({activeJobs.length})
            </h2>
            {activeJobs.map((job) => (
              <button
                type="button"
                aria-pressed={selectedJob?.id === job.id}
                key={job.id}
                onClick={() => setSelectedId(job.id)}
                className={`w-full text-left p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  selectedJob?.id === job.id
                    ? 'border-electric bg-white shadow-md'
                    : 'border-border bg-white hover:border-slate/40'
                }`}
              >
                <span className="flex justify-between items-center mb-1">
                  <span className="font-mono text-xs font-bold text-charcoal">{job.booking_ref}</span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-electric/10 text-electric">
                    {job.status.replace(/_/g, ' ')}
                  </span>
                </span>
                <span className="block font-bold text-sm text-charcoal">{job.service?.name}</span>
                <span className="block text-xs text-slate mt-1">{job.address?.address_line1}, {job.address?.city}</span>
              </button>
            ))}
          </div>

          {/* Job Workflow Controls */}
          {selectedJob && (
            <div className="lg:col-span-8 bg-white rounded-3xl p-6 lg:p-8 border border-border space-y-8">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
                <div>
                  <span className="text-xs font-mono font-bold text-slate">
                    REF: {selectedJob.booking_ref}
                  </span>
                  <h2 className="text-xl font-extrabold text-charcoal font-heading mt-0.5">
                    {selectedJob.service?.name}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(
                      `${selectedJob.address?.address_line1}, ${selectedJob.address?.city}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-ivory border border-border text-xs font-bold text-charcoal hover:border-electric transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5 text-electric" />
                    Open Maps
                  </a>
                </div>
              </div>

              {/* Customer & Location */}
              <div className="p-4 rounded-2xl bg-ivory border border-border space-y-2 text-xs">
                <div className="flex justify-between font-semibold text-charcoal">
                  <span>Customer Destination:</span>
                  <span>{selectedJob.address?.label || 'Home'}</span>
                </div>
                <p className="text-slate">
                  {selectedJob.address?.address_line1}, {selectedJob.address?.city} - {selectedJob.address?.pincode}
                </p>
                <div className="pt-2 text-charcoal">
                  <strong>Issue Reported:</strong> {selectedJob.problem_description}
                </div>
              </div>

              {/* Step By Step Technician Actions */}
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-charcoal font-heading">
                  Field Job Workflow
                </h3>

                <div className="space-y-3">
                  {/* Step 1: Mark Arrived */}
                  <div className="p-4 rounded-2xl border border-border flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-charcoal">1. Arrival at Customer Site</h4>
                      <p className="text-[11px] text-slate">Mark arrived once you reach the location</p>
                    </div>
                    {selectedJob.status === 'technician_assigned' || selectedJob.status === 'technician_on_way' ? (
                      <Button
                        size="sm"
                        onClick={() => updateBookingStatus(selectedJob.id, 'technician_arrived')}
                      >
                        Mark Arrived
                      </Button>
                    ) : (
                      <span className="text-xs font-bold text-success flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Arrived
                      </span>
                    )}
                  </div>

                  {/* Step 2: Start Inspection */}
                  <div className="p-4 rounded-2xl border border-border flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-charcoal">2. Start Appliance Diagnostics</h4>
                      <p className="text-[11px] text-slate">Disassemble & inspect key electrical/mechanical parts</p>
                    </div>
                    {selectedJob.status === 'technician_arrived' ? (
                      <Button
                        size="sm"
                        onClick={() => updateBookingStatus(selectedJob.id, 'inspection_started')}
                      >
                        Start Inspection
                      </Button>
                    ) : selectedJob.status === 'technician_assigned' || selectedJob.status === 'technician_on_way' ? (
                      <span className="text-xs text-slate">Pending arrival</span>
                    ) : (
                      <span className="text-xs font-bold text-success flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Started
                      </span>
                    )}
                  </div>

                  {/* Step 3: Create & Submit Estimate */}
                  <div className="p-4 rounded-2xl border border-border flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-charcoal">3. Quotation & Estimate</h4>
                      <p className="text-[11px] text-slate">Provide itemized labour & spare parts for customer approval</p>
                    </div>
                    {selectedJob.status === 'inspection_started' ? (
                      <Button
                        size="sm"
                        variant="mint"
                        onClick={() => setShowEstimateModal(true)}
                        icon={<FileText className="w-4 h-4" />}
                      >
                        Create Estimate
                      </Button>
                    ) : selectedJob.status === 'estimate_submitted' ? (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-warning/20 text-amber-900">
                        Waiting for Customer Approval
                      </span>
                    ) : selectedJob.status === 'repair_in_progress' || selectedJob.status === 'completed' ? (
                      <span className="text-xs font-bold text-success flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Approved
                      </span>
                    ) : (
                      <span className="text-xs text-slate">Inspect first</span>
                    )}
                  </div>

                  {/* Step 4: Finish Repair */}
                  <div className="p-4 rounded-2xl border border-border flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-charcoal">4. Complete Repair & Test</h4>
                      <p className="text-[11px] text-slate">Confirm appliance runs properly and mark job completed</p>
                    </div>
                    {selectedJob.status === 'repair_in_progress' ? (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => updateBookingStatus(selectedJob.id, 'completed')}
                      >
                        Mark Job Completed
                      </Button>
                    ) : selectedJob.status === 'completed' ? (
                      <span className="text-xs font-bold text-success flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Job Completed
                      </span>
                    ) : (
                      <span className="text-xs text-slate">Awaiting repair</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Estimate Creation Modal */}
      <Modal
        isOpen={showEstimateModal}
        onClose={() => setShowEstimateModal(false)}
        title="Submit Repair Estimate"
        size="lg"
      >
        <form onSubmit={handleEstimateSubmit} className="space-y-4 text-xs">
          <div>
            <label htmlFor="diagnosis" className="block font-semibold text-charcoal mb-1">Diagnosis</label>
            <textarea
              id="diagnosis"
              rows={2}
              placeholder="e.g. Compressor starting relay burnt out, condenser filter clogged."
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-border text-xs focus:outline-none focus:border-electric"
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-charcoal">Line Items (Labour & Spare Parts)</span>
              <button
                type="button"
                onClick={handleAddItem}
                className="text-electric font-semibold flex items-center gap-1 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Add Item
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {items.map((it, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_1fr_auto] sm:grid-cols-[auto_1fr_4rem_6rem_auto] gap-2 items-center">
                  <select
                    aria-label={`Item type ${idx + 1}`}
                    value={it.itemType}
                    onChange={(e) => {
                      const updated = [...items];
                      updated[idx].itemType = e.target.value as 'labour' | 'spare_part';
                      setItems(updated);
                    }}
                    className="col-span-1 min-w-0 p-2 rounded-lg border border-border text-xs bg-ivory"
                  >
                    <option value="labour">Labour</option>
                    <option value="spare_part">Spare Part</option>
                  </select>

                  <input
                    aria-label={`Description ${idx + 1}`}
                    type="text"
                    placeholder="Description"
                    value={it.description}
                    onChange={(e) => {
                      const updated = [...items];
                      updated[idx].description = e.target.value;
                      setItems(updated);
                    }}
                    className="col-span-2 sm:col-span-1 min-w-0 p-2 rounded-lg border border-border text-xs"
                    required
                  />

                  <input
                    aria-label={`Quantity ${idx + 1}`}
                    type="number"
                    min={1}
                    required
                    value={Number.isFinite(it.quantity) ? it.quantity : ''}
                    onChange={(e) => {
                      const updated = [...items];
                      updated[idx].quantity = e.target.valueAsNumber;
                      setItems(updated);
                    }}
                    className="min-w-0 w-full p-2 rounded-lg border border-border text-xs text-center"
                  />

                  <input
                    aria-label={`Unit price ${idx + 1}`}
                    type="number"
                    min={0}
                    placeholder="Price"
                    step="0.01"
                    value={Number.isFinite(it.unitPrice) ? it.unitPrice : ''}
                    onChange={(e) => {
                      const updated = [...items];
                      updated[idx].unitPrice = e.target.valueAsNumber;
                      setItems(updated);
                    }}
                    className="min-w-0 w-full p-2 rounded-lg border border-border text-xs text-right font-mono"
                    required
                  />

                  {items.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove item ${idx + 1}`}
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1 text-slate hover:text-error"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-ivory rounded-xl flex justify-between items-center font-bold text-sm">
            <span>Total Quotation:</span>
            <span className="font-mono text-electric">{totalEstimateAmount === null ? 'Check quantities and prices' : '₹' + totalEstimateAmount}</span>
          </div>

          <Button disabled={totalEstimateAmount === null} fullWidth type="submit" size="md">
            Transmit Estimate to Customer
          </Button>
        </form>
      </Modal>
    </div>
  );
}
