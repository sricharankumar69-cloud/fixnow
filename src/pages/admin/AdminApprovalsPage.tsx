import { useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, AlertOctagon, Eye, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useDataStore } from '@/stores/dataStore';
import type { TechnicianProfile } from '@/types/database';

export default function AdminApprovalsPage() {
  const { technicians, approveTechnician, rejectTechnician, suspendTechnician } = useDataStore();
  const [selectedTech, setSelectedTech] = useState<TechnicianProfile | null>(null);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Technician Onboarding & Document Verification
        </h1>
        <p className="text-sm text-slate mt-1">
          Review candidate identity documents, verify trade certifications, and approve platform access.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-border overflow-hidden">
        <div className="p-4 border-b border-border bg-ivory/50 flex justify-between items-center">
          <h2 className="text-xs font-bold uppercase tracking-wider text-charcoal">
            Applicant Roster ({technicians.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory border-b border-border text-slate">
              <tr>
                <th className="p-4">Technician Name</th>
                <th className="p-4">Experience</th>
                <th className="p-4">Documents</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {technicians.map((tech) => (
                <tr key={tech.id} className="hover:bg-ivory/50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={tech.profile?.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
                        alt="Avatar"
                        className="w-9 h-9 rounded-xl object-cover border border-border"
                      />
                      <div>
                        <span className="font-bold text-sm text-charcoal block">
                          {tech.profile?.full_name}
                        </span>
                        <span className="text-slate text-[11px]">{tech.profile?.email}</span>
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <span className="font-semibold text-charcoal">{tech.experience_years} Years</span>
                    <span className="text-slate block text-[10px]">Radius: {tech.service_radius_km} km</span>
                  </td>

                  <td className="p-4">
                    <button
                      onClick={() => setSelectedTech(tech)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-ivory border border-border font-semibold text-electric hover:bg-white transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> Review Files
                    </button>
                  </td>

                  <td className="p-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                        tech.approval_status === 'approved'
                          ? 'bg-mint/15 text-success'
                          : tech.approval_status === 'pending'
                          ? 'bg-warning/20 text-warning'
                          : tech.approval_status === 'suspended'
                          ? 'bg-error/15 text-error'
                          : 'bg-slate/15 text-slate'
                      }`}
                    >
                      {tech.approval_status}
                    </span>
                  </td>

                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {tech.approval_status !== 'approved' && (
                        <Button
                          size="sm"
                          variant="mint"
                          onClick={() => approveTechnician(tech.id)}
                        >
                          Approve
                        </Button>
                      )}
                      {tech.approval_status === 'pending' && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => rejectTechnician(tech.id)}
                        >
                          Reject
                        </Button>
                      )}
                      {tech.approval_status === 'approved' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => suspendTechnician(tech.id)}
                          className="!text-error hover:!bg-error/5"
                        >
                          Suspend
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Documents Modal */}
      {selectedTech && (
        <Modal
          isOpen={!!selectedTech}
          onClose={() => setSelectedTech(null)}
          title={`Review Credentials: ${selectedTech.profile?.full_name}`}
          size="lg"
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-ivory border border-border space-y-1">
              <span className="font-bold text-charcoal">Professional Bio</span>
              <p className="text-slate">{selectedTech.bio || 'No bio submitted.'}</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-border space-y-3">
                <span className="font-bold text-charcoal block">1. Government Photo ID</span>
                {selectedTech.id_proof_url ? (
                  <img
                    src={selectedTech.id_proof_url}
                    alt="ID Proof"
                    className="w-full h-36 object-cover rounded-xl border border-border"
                  />
                ) : (
                  <div className="h-36 bg-ivory rounded-xl flex items-center justify-center text-slate">
                    No image uploaded
                  </div>
                )}
              </div>

              <div className="p-4 rounded-2xl border border-border space-y-3">
                <span className="font-bold text-charcoal block">2. Trade Certificate</span>
                {selectedTech.certificate_url ? (
                  <img
                    src={selectedTech.certificate_url}
                    alt="Certificate"
                    className="w-full h-36 object-cover rounded-xl border border-border"
                  />
                ) : (
                  <div className="h-36 bg-ivory rounded-xl flex items-center justify-center text-slate">
                    No certificate uploaded
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <Button
                fullWidth
                variant="mint"
                onClick={() => {
                  approveTechnician(selectedTech.id);
                  setSelectedTech(null);
                }}
              >
                Approve & Grant Live Access
              </Button>
              <Button
                fullWidth
                variant="danger"
                onClick={() => {
                  rejectTechnician(selectedTech.id);
                  setSelectedTech(null);
                }}
              >
                Reject Application
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
