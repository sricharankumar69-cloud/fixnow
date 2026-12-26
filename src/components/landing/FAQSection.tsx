import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { AnimatedSection, StaggerChildren, staggerItem } from '@/components/ui/AnimatedSection';
import { FAQ_DATA } from '@/lib/constants';

interface FAQProps {
  question: string;
  answer: string;
}

function FAQItem({ question, answer }: FAQProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      variants={staggerItem}
      className="border border-border rounded-xl overflow-hidden bg-white hover:border-electric/20 transition-colors"
    >
      <button
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-5 py-4 text-left cursor-pointer"
      >
        <span className="text-sm font-semibold text-charcoal pr-4">{question}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="shrink-0"
        >
          <ChevronDown className="w-4 h-4 text-slate" />
        </motion.span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            <div className="px-5 pb-4">
              <p className="text-sm text-slate leading-relaxed">{answer}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function FAQSection() {
  return (
    <section id="faq" className="py-20 lg:py-28 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection className="text-center mb-14">
          <span className="text-xs font-semibold uppercase tracking-widest text-electric">FAQ</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-midnight font-heading tracking-tight">
            Frequently Asked Questions
          </h2>
        </AnimatedSection>

        <StaggerChildren className="space-y-3">
          {FAQ_DATA.map((faq) => (
            <div key={faq.question}>
              <FAQItem question={faq.question} answer={faq.answer} />
            </div>
          ))}
        </StaggerChildren>
      </div>
    </section>
  );
}
