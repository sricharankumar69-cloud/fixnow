import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Snowflake, Thermometer, WashingMachine, Monitor,
  Microwave, Flame, Droplets, Zap,
} from 'lucide-react';
import { AnimatedSection, StaggerChildren, staggerItem } from '@/components/ui/AnimatedSection';
import { SERVICES_DATA } from '@/lib/constants';

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  Snowflake, Thermometer, WashingMachine, Monitor,
  Microwave, Flame, Droplets, Zap,
};

export function ServicesSection() {
  const navigate = useNavigate();

  return (
    <section id="services" className="py-20 lg:py-28 bg-ivory scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold uppercase tracking-widest text-electric">Our Services</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-midnight font-heading tracking-tight">
            Expert Repairs for Every Appliance
          </h2>
          <p className="mt-3 text-slate text-sm sm:text-base leading-relaxed">
            From air conditioners to water purifiers, our verified technicians
            handle all major home appliances with care.
          </p>
        </AnimatedSection>

        <StaggerChildren className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-5">
          {SERVICES_DATA.map((service) => {
            const IconComponent = iconMap[service.icon];
            return (
              <motion.div
                key={service.slug}
                variants={staggerItem}
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                onClick={() => navigate(`/customer/book?category=${encodeURIComponent(service.slug)}`)}
                className="group cursor-pointer bg-white rounded-2xl border border-border p-5 hover:border-electric/30 hover:shadow-lg hover:shadow-electric/5 transition-all duration-300"
              >
                <div className="w-11 h-11 rounded-xl bg-electric/8 group-hover:bg-electric/15 flex items-center justify-center transition-colors mb-4">
                  {IconComponent && <IconComponent className="w-5 h-5 text-electric" />}
                </div>
                <h3 className="text-sm font-semibold text-charcoal font-heading group-hover:text-electric transition-colors">
                  {service.name}
                </h3>
                <p className="text-xs text-slate mt-1.5 leading-relaxed line-clamp-2">
                  {service.description}
                </p>
                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                  <span className="text-xs text-slate">
                    From <span className="font-semibold text-charcoal">₹{service.price}</span>
                  </span>
                  <span className="text-xs font-medium text-electric opacity-0 group-hover:opacity-100 transition-opacity">
                    Book Now →
                  </span>
                </div>
              </motion.div>
            );
          })}
        </StaggerChildren>
      </div>
    </section>
  );
}
