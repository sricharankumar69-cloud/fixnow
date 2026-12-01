import { motion } from 'motion/react';
import { Laptop, MessageSquare, UserCheck, ThumbsUp } from 'lucide-react';
import { AnimatedSection, StaggerChildren, staggerItem } from '@/components/ui/AnimatedSection';

const steps = [
  {
    icon: Laptop,
    title: 'Choose Your Appliance',
    description: 'Select from our wide range of supported home appliances.',
    step: '01',
  },
  {
    icon: MessageSquare,
    title: 'Describe the Problem',
    description: 'Tell us what\'s wrong and upload photos if possible.',
    step: '02',
  },
  {
    icon: UserCheck,
    title: 'Get Matched',
    description: 'We connect you with a verified technician near you.',
    step: '03',
  },
  {
    icon: ThumbsUp,
    title: 'Relax While We Fix It',
    description: 'Your technician arrives and handles the repair professionally.',
    step: '04',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold uppercase tracking-widest text-electric">How It Works</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-midnight font-heading tracking-tight">
            Four Simple Steps
          </h2>
          <p className="mt-3 text-slate text-sm sm:text-base leading-relaxed">
            Getting your appliance repaired has never been easier. Book in minutes, get it fixed the same day.
          </p>
        </AnimatedSection>

        <StaggerChildren className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.step}
              variants={staggerItem}
              className="relative group"
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-[calc(100%+8px)] w-[calc(100%-56px)] h-[2px] bg-border" />
              )}

              <div className="p-6 rounded-2xl border border-border hover:border-electric/20 hover:shadow-md transition-all duration-300 bg-ivory/50 h-full">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-electric/10 flex items-center justify-center">
                    <step.icon className="w-5 h-5 text-electric" />
                  </div>
                  <span className="text-xs font-bold text-electric/50 font-heading">{step.step}</span>
                </div>
                <h3 className="text-base font-semibold text-charcoal font-heading">{step.title}</h3>
                <p className="text-sm text-slate mt-2 leading-relaxed">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </StaggerChildren>
      </div>
    </section>
  );
}
