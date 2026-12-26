import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

interface LegalPageProps {
  type: 'privacy' | 'terms';
}

export default function LegalPage({ type }: LegalPageProps) {
  const isPrivacy = type === 'privacy';

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1 pt-8 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-3xl border border-border p-8 lg:p-10 space-y-6">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-electric hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
            </Link>

            <h1 className="text-3xl font-extrabold text-midnight font-heading">
              {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
            </h1>
            <p className="text-xs text-slate">Last updated: November 2026</p>

            {isPrivacy ? (
              <div className="space-y-4 text-sm text-charcoal leading-relaxed">
                <p>
                  FixNow respects your privacy and protects your personal information, saved addresses, and service booking history.
                </p>
                <h2 className="text-base font-bold font-heading pt-2">1. Information We Collect</h2>
                <p className="text-slate">
                  We collect your name, contact details, service location, appliance issue details, and payment verification records solely to fulfill home appliance repair requests.
                </p>
                <h2 className="text-base font-bold font-heading pt-2">2. Location & Technician Matching</h2>
                <p className="text-slate">
                  Your precise service address is only shared with the verified technician assigned to your booking after acceptance.
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-sm text-charcoal leading-relaxed">
                <p>
                  By booking an appliance repair or registering as a technician on FixNow, you agree to transparent inspection pricing and estimate approval rules.
                </p>
                <h2 className="text-base font-bold font-heading pt-2">1. Inspection & Estimates</h2>
                <p className="text-slate">
                  Every booking carries a clearly stated inspection fee. Repair work only proceeds once the customer reviews and approves the technician's itemized estimate.
                </p>
                <h2 className="text-base font-bold font-heading pt-2">2. Service Warranty</h2>
                <p className="text-slate">
                  Completed repairs handled through FixNow include a 30-day workmanship warranty on replaced components and labour.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
