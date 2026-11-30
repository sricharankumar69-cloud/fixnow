import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/landing/HeroSection';
import { TrustIndicators } from '@/components/landing/TrustIndicators';
import { ServicesSection } from '@/components/landing/ServicesSection';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { TechnicianCTA } from '@/components/landing/TechnicianCTA';
import { TestimonialsSection } from '@/components/landing/TestimonialsSection';
import { FAQSection } from '@/components/landing/FAQSection';
import { PageTransition } from '@/components/ui/AnimatedSection';

export default function LandingPage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60);
    }
  }, [hash]);

  return (
    <PageTransition>
      <Navbar />
      <main>
        <HeroSection />
        <TrustIndicators />
        <ServicesSection />
        <HowItWorks />
        <TechnicianCTA />
        <TestimonialsSection />
        <FAQSection />
      </main>
      <Footer />
    </PageTransition>
  );
}
