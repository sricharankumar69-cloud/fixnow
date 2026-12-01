import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { MapPin, ArrowRight, ShieldCheck, CheckCircle2, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function HeroSection() {
  const navigate = useNavigate();
  const [location, setLocation] = useState('');
  const [imgError, setImgError] = useState(false);

  const handleBookClick = () => {
    const trimmed = location.trim();
    if (trimmed) {
      navigate(`/customer/book?location=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/customer/book');
    }
  };

  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-midnight">
      {/* Background - Layered depth */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-midnight via-midnight/95 to-navy" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
        <div className="absolute top-1/4 right-1/4 w-[520px] h-[520px] rounded-full bg-electric/6 blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 w-[380px] h-[380px] rounded-full bg-mint/5 blur-[100px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 lg:py-32 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Content */}
          <div className="max-w-xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-electric/12 border border-electric/25 mb-6"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-mint animate-pulse" />
              <span className="text-xs font-medium text-bright-blue">Verified doorstep appliance care</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-white leading-[1.1] tracking-tight font-heading"
            >
              Your Appliances Deserve a{' '}
              <span className="relative inline-block">
                <span className="text-electric">Quick Fix</span>
                <motion.span
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 0.6, delay: 0.7 }}
                  className="absolute bottom-1 left-0 h-[3px] bg-electric/40 rounded-full"
                />
              </span>
              .
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.35 }}
              className="mt-5 text-base sm:text-lg text-slate leading-relaxed"
            >
              Book trusted local repair professionals for your home appliances.
              Fast booking, verified technicians and transparent pricing.
            </motion.p>

            {/* Location Input */}
            <motion.form
              onSubmit={(e) => {
                e.preventDefault();
                handleBookClick();
              }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.45 }}
              className="mt-8 flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate" />
                <input
                  type="text"
                  placeholder="Enter your location or PIN code"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-slate text-sm focus:outline-none focus:ring-2 focus:ring-electric/40 focus:border-electric/50 transition-all"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                iconRight={<ArrowRight className="w-4 h-4" />}
                className="whitespace-nowrap"
              >
                Book a Repair
              </Button>
            </motion.form>

            {/* Secondary CTA */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="mt-4 flex items-center gap-4"
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/auth/register?role=technician')}
                className="!text-slate hover:!text-white"
              >
                Become a Technician →
              </Button>
            </motion.div>

            {/* Key Guarantees */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.7 }}
              className="mt-10 pt-8 border-t border-white/10 grid grid-cols-3 gap-6"
            >
              {[
                { value: 'Same-Day', label: 'Doorstep Visits' },
                { value: 'Upfront', label: 'Digital Estimates' },
                { value: '30-Day', label: 'Service Warranty' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-lg sm:text-xl font-bold text-white font-heading">{stat.value}</div>
                  <div className="text-xs text-slate mt-0.5">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right Visual - Authentic Photographic Composition */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="hidden lg:block relative"
          >
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden aspect-[4/5] bg-navy border border-white/10 shadow-2xl">
                {!imgError ? (
                  <img
                    src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80"
                    alt="Verified FixNow technician inspecting and repairing a home air conditioner"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-navy to-midnight">
                    <div className="w-16 h-16 rounded-2xl bg-electric/20 flex items-center justify-center mb-4">
                      <Wrench className="w-8 h-8 text-electric" />
                    </div>
                    <p className="text-sm font-semibold text-white">Certified Home Appliance Technicians</p>
                    <p className="text-xs text-slate mt-1">Inspection, transparent estimates, and guaranteed repair</p>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-midnight/80 via-midnight/15 to-transparent" />

                {/* Floating card - Service Estimate & Completion */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.85, duration: 0.45 }}
                  className="absolute bottom-5 left-5 right-5 p-4 rounded-xl bg-white/95 backdrop-blur-sm shadow-lg border border-border"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-mint/15 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-mint" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-charcoal">Transparent Inspection & Repair</p>
                        <p className="text-xs text-slate">Approve itemized estimate before work begins</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-electric bg-electric/10 px-2.5 py-1 rounded-lg shrink-0">
                      ₹199 visit
                    </span>
                  </div>
                </motion.div>
              </div>

              {/* Floating Verification Badge */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.45 }}
                className="absolute -top-4 -right-4 px-4 py-2.5 rounded-xl bg-white shadow-lg border border-border"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-mint" />
                  <span className="text-xs font-semibold text-charcoal">Background-Verified Pros</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
