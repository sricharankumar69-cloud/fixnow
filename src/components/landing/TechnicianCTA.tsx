import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Users, TrendingUp, Clock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AnimatedSection } from '@/components/ui/AnimatedSection';

export function TechnicianCTA() {
  const navigate = useNavigate();

  return (
    <section className="py-20 lg:py-28 bg-midnight relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-electric/5 blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-mint/5 blur-[80px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <AnimatedSection>
            <span className="text-xs font-semibold uppercase tracking-widest text-mint">Join Our Network</span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">
              Are You a Skilled Technician?
            </h2>
            <p className="mt-4 text-base text-blue-100 leading-relaxed max-w-lg">
              Join FixNow, connect with customers in your area and grow your repair business.
              Set your own schedule, earn more, and build your reputation.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-6">
              {[
                { icon: Users, label: 'More Customers', value: 'Direct Access' },
                { icon: TrendingUp, label: 'Better Earnings', value: 'Competitive Pay' },
                { icon: Clock, label: 'Flexibility', value: 'Your Schedule' },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <div className="w-10 h-10 rounded-xl bg-white/8 mx-auto flex items-center justify-center mb-2">
                    <item.icon className="w-5 h-5 text-blue-200" />
                  </div>
                  <div className="text-xs font-semibold text-white">{item.value}</div>
                  <div className="text-xs text-blue-100 mt-0.5">{item.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Button
                size="lg"
                onClick={() => navigate('/auth/register?role=technician')}
                iconRight={<ArrowRight className="w-4 h-4" />}
              >
                Join as a Technician
              </Button>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={0.2} direction="right" className="hidden lg:block">
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-navy/60 border border-white/10">
              <div className="absolute inset-0 flex items-center justify-center p-8">
                <div className="w-full max-w-sm space-y-4">
                  {/* Illustrative example */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10"
                  >
                    <div className="text-xs text-blue-100 mb-1">Example earnings</div>
                    <div className="text-2xl font-bold text-white font-heading">₹3,450</div>
                    <div className="text-xs text-mint mt-1">↑ 3 jobs completed</div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10"
                  >
                    <div className="text-xs text-blue-100 mb-1">Example rating</div>
                    <div className="text-xl font-bold text-white font-heading">4.9 ★</div>
                    <div className="text-xs text-blue-100 mt-1">Based on 127 reviews</div>
                  </motion.div>
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}
