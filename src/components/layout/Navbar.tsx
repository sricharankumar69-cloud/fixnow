import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Menu, MapPin } from 'lucide-react'
import { Dialog } from '@/components/repair/ui'
import { useAuthStore } from '@/stores/authStore'

export function Navbar() {
  const navigate = useNavigate()
  const { pathname, hash } = useLocation()
  const user = useAuthStore(state => state.user)
  const [panel, show] = useState<'menu' | 'location'>()
  const [location, setLocation] = useState('')
  function go(url: string) {
    show(undefined)
    if (url !== pathname + hash) {
      navigate(url)
    } else if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }
  return (
    <div className="fixnow">
      <a className="skip" href="#main">Skip to content</a>
      <header>
        <div className="container head guest">
          <button className="brand" aria-label="FixNow home" onClick={() => go('/')}>
            <img alt="" src="/favicon.svg" /><span>Fix<em>Now</em></span>
          </button>
          <button className="place" onClick={() => show('location')}><MapPin size={19} />Location</button>
          <nav aria-label="Main">
            <button onClick={() => go('/#services')}>Services</button>
            <button onClick={() => go('/#how-it-works')}>How it works</button>
            <button onClick={() => go('/auth/register?role=technician')}>Become a technician</button>
            {pathname !== '/' && <button onClick={() => go('/customer/book')}>Get a repair</button>}
          </nav>
          <div className="row account">
            <button className="primary" onClick={() => go(user ? '/' + user.role : '/auth/login')}>
              {user ? 'Dashboard' : 'Sign in'}
            </button>
            <button className="icon menu" aria-label="Menu" aria-haspopup="dialog" onClick={() => show('menu')}><Menu /></button>
          </div>
        </div>
      </header>
      {panel === 'menu' && <Dialog title="Menu" close={() => show(undefined)}>
        <div className="stack">
          <button onClick={() => show('location')}>Choose location</button>
          <button onClick={() => go('/#services')}>Services</button>
          <button onClick={() => go('/#how-it-works')}>How it works</button>
          <button onClick={() => go('/auth/register?role=technician')}>Become a technician</button>
          <button onClick={() => go('/#about')}>About us</button>
          <button onClick={() => go('/#faq')}>Help</button>
        </div>
      </Dialog>}
      {panel === 'location' && <Dialog title="Service location" close={() => show(undefined)}>
        <form className="stack" onSubmit={event => {
          event.preventDefault()
          go('/customer/book?location=' + encodeURIComponent(location.trim()))
        }}>
          <label className="field">Area or address
            <input value={location} onChange={event => setLocation(event.target.value)} required />
          </label>
          <button className="primary" disabled={!location.trim()}>Book a service</button>
        </form>
      </Dialog>}
    </div>
  )
}
