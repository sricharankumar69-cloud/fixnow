import { motion } from 'motion/react';
import { ShieldCheck, FileText, Home, CreditCard } from 'lucide-react';
import { StaggerChildren, staggerItem } from '@/components/ui/AnimatedSection';

const indicators = [
  { icon: ShieldCheck, label: 'Verified Professionals', desc: 'Identity and trade credentials checked by an admin' },
  { icon: FileText, label: 'Transparent Estimates', desc: 'Detailed breakdown before any repair begins' },
  { icon: Home, label: 'Convenient Home Service', desc: 'Request a visit at a time that works for you' },
  { icon: CreditCard, label: 'Cash after repair', desc: 'Pay your technician directly in cash' },
];

export function TrustIndicators() {
  return (
    <section id="about" className="py-16 bg-white border-y border-border scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <StaggerChildren className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {indicators.map((item) => (
            <motion.div
              key={item.label}
              variants={{ ...staggerItem, hidden: { y: 20 } }}
              className="flex flex-col items-center text-center p-4"
            >
              <div className="w-12 h-12 rounded-xl bg-electric/8 flex items-center justify-center mb-3">
                <item.icon className="w-5 h-5 text-electric" />
              </div>
              <h3 className="text-sm font-semibold text-charcoal font-heading">{item.label}</h3>
              <p className="text-xs text-slate mt-1 leading-relaxed max-w-[200px]">{item.desc}</p>
            </motion.div>
          ))}
        </StaggerChildren>
      </div>
    </section>
  );
}
