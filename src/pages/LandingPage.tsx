import { lazy, Suspense, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'
import { Paint } from '@/components/repair/Art'
import { ServiceFinder } from '@/components/repair/ServiceFinder'
import { Transition } from '@/components/repair/ui'
import { categorySlug } from '@/components/repair/model'
import { useAuthStore } from '@/stores/authStore'
import { isDemo } from '@/lib/supabase'
import { Footer } from '@/components/layout/Footer';
import { TrustIndicators } from '@/components/landing/TrustIndicators';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { TechnicianCTA } from '@/components/landing/TechnicianCTA';
const DemoReviews = import.meta.env.DEV ? lazy(() => import('@/components/landing/TestimonialsSection')
  .then(module => ({ default: module.TestimonialsSection }))) : null
import { FAQSection } from '@/components/landing/FAQSection';

export default function LandingPage() {
  const { hash } = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore(state => state.user)
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [hash])
  return (
    <>
      <Navbar />
      <div className="fixnow">
        <Paint />
        <main className="container" tabIndex={-1} id="main">
          <Transition>
            <ServiceFinder name={user?.full_name.split(' ')[0]} pick={(device, query) => {
              const params = new URLSearchParams({ category: categorySlug(device)! })
              if (query) params.set('q', query)
              navigate('/customer/book?' + params)
            }} />
          </Transition>
        </main>
      </div>
      <TrustIndicators />
      <HowItWorks />
      <TechnicianCTA />
      {isDemo && DemoReviews && <Suspense fallback={null}><DemoReviews /></Suspense>}
      <FAQSection />
      <Footer />
    </>
  )
}
