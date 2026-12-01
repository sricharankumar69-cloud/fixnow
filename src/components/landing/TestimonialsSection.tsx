import { motion } from 'motion/react';
import { Star, ShieldCheck, MessageSquare } from 'lucide-react';
import { AnimatedSection, StaggerChildren, staggerItem } from '@/components/ui/AnimatedSection';
import { useDataStore } from '@/stores/dataStore';

export function TestimonialsSection() {
  const { reviews } = useDataStore();

  return (
    <section className="py-20 lg:py-28 bg-ivory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold uppercase tracking-widest text-electric">Testimonials</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-midnight font-heading tracking-tight">
            What Our Customers Say
          </h2>
          <p className="mt-3 text-slate text-sm sm:text-base leading-relaxed">
            Verified feedback submitted after completed appliance repairs on FixNow.
          </p>
        </AnimatedSection>

        {reviews.length === 0 ? (
          <AnimatedSection delay={0.15}>
            <div className="text-center py-14 px-6 bg-white rounded-2xl border border-border">
              <div className="w-14 h-14 rounded-2xl bg-electric/8 mx-auto flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6 text-electric" />
              </div>
              <p className="text-sm text-slate max-w-md mx-auto">
                Customer reviews will appear here as soon as completed repairs are rated.
              </p>
            </div>
          </AnimatedSection>
        ) : (
          <StaggerChildren className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.slice(0, 6).map((rev) => (
              <motion.div
                key={rev.id}
                variants={staggerItem}
                className="bg-white rounded-2xl border border-border p-6 flex flex-col justify-between space-y-4 hover:border-electric/25 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= rev.rating ? 'text-warning fill-warning' : 'text-border'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success bg-mint/15 px-2 py-0.5 rounded-full">
                      <ShieldCheck className="w-3 h-3" />
                      Verified Repair
                    </span>
                  </div>
                  <p className="text-sm text-charcoal leading-relaxed">
                    "{rev.comment || 'Great service and timely repair.'}"
                  </p>
                </div>

                <div className="pt-4 border-t border-border flex items-center justify-between text-xs">
                  <span className="font-semibold text-charcoal">
                    {rev.customer?.full_name || 'FixNow Customer'}
                  </span>
                  <span className="text-slate">
                    {new Date(rev.created_at).toLocaleDateString()}
                  </span>
                </div>
              </motion.div>
            ))}
          </StaggerChildren>
        )}
      </div>
    </section>
  );
}
