import { lazy, Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  CalendarDays, ChevronDown, ClipboardCheck, Headphones, House, LogOut, MapPin, Menu,
  Palette, PanelsTopLeft, PlayCircle, Settings2, Wallet, Wrench, type LucideIcon,
} from 'lucide-react'
import { NotificationsPopover } from '@/components/common/NotificationsPopover'
import { useAuthStore } from '@/stores/authStore'
import { useDataStore } from '@/stores/dataStore'
import { isDemo } from '@/lib/supabase'
import type { UserRole } from '@/types/database'
import { Paint } from './Art'
import { Dialog, Option, Transition } from './ui'
import { addressLabel } from './jobs'

const MotionLab = lazy(() => import('./Lab').then(m => ({ default: m.MotionLab })))
const Design = lazy(() => import('./Lab').then(m => ({ default: m.Design })))
const roles = [
  ['customer', 'Customer', House], ['technician', 'Technician', Wrench], ['admin', 'Admin', PanelsTopLeft],
] as const
const tools = [['motion', 'Motion', PlayCircle], ['design', 'Design', Palette]] as const
const tabs = {
  customer: [['', 'Home', House], ['bookings', 'My bookings', CalendarDays], ['support', 'Help', Headphones]],
  technician: [['', 'Jobs', House], ['earnings', 'Earnings', Wallet], ['profile', 'Profile', Wrench]],
  admin: [['', 'Overview', House], ['approvals', 'Verification', ClipboardCheck], ['settings', 'Settings', Settings2]],
} as const

type MenuItem = { icon: LucideIcon; label: string; path: string }
export type AddressSelection = { addressId: string }

function DemoNavigation({ role, lab }: { role: UserRole; lab: string | null }) {
  const navigate = useNavigate()
  const login = useAuthStore(state => state.loginAsDemo)
  return (
    <div className="fixnow demo-bar"><nav className="dock" aria-label="Demo views">
      <span>Demo</span>
      {roles.map(([id, name, Icon]) => (
        <button key={id} aria-pressed={!lab && id === role} onClick={() => {
          if (id !== role) login(id)
          navigate('/' + id)
        }}><Icon size={18} />{name}</button>
      ))}
      {tools.map(([id, name, Icon]) => (
        <button key={id} aria-pressed={lab === id} onClick={() => navigate(`/${role}?lab=${id}`)}>
          <Icon size={18} />{name}
        </button>
      ))}
    </nav></div>
  )
}

export function DashboardLayout({ items }: { items: MenuItem[] }) {
  const { user, signOut } = useAuthStore()
  const addresses = useDataStore(state => state.addresses)
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const [params] = useSearchParams()
  const [openPanel, setPanel] = useState<{ route: string; value?: 'menu' | 'address' }>()
  const route = pathname + search
  const panel = openPanel?.route === route ? openPanel.value : undefined
  const show = (value?: 'menu' | 'address') => setPanel({ route, value })
  const [selected, select] = useState('')
  const address = addresses.find(item => item.id === selected) ?? addresses[0]
  const role = user!.role
  const root = '/' + role
  const onHome = pathname === root || pathname === root + '/'
  const lab = isDemo && onHome ? tools.find(([key]) => key === params.get('lab'))?.[0] ?? null : null
  const initials = user!.full_name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()
  useEffect(() => {
    document.querySelector('.portal .scroller')?.scrollTo(0, 0)
  }, [pathname, search])
  function go(path: string) {
    show(undefined)
    navigate(path)
  }
  return (
    <div className="portal">
      <Paint />
      <div className="scroller">
        <div className="fixnow">
          <a className="skip" href="#main">Skip to content</a>
          <header>
            <div className="container head">
              <button className="brand" onClick={() => go('/')} aria-label="FixNow home">
                <img alt="" src="/favicon.svg" /><span>Fix<em>Now</em></span>
              </button>
              {role === 'customer' ? (
                <button className="place" onClick={() => show('address')}>
                  <MapPin size={19} />{address?.city || 'Address'}<ChevronDown size={16} />
                </button>
              ) : <span className="place">{role === 'admin' ? 'Admin' : 'Technician'}</span>}
              <nav aria-label="Workspace">
                {tabs[role].map(([path, name, Icon]) => {
                  const url = path ? root + '/' + path : root
                  const current = !lab && pathname === url
                  return <button key={url} className={current ? 'current' : ''}
                    aria-current={current ? 'page' : undefined} onClick={() => go(url)}><Icon />{name}</button>
                })}
              </nav>
              <div className="row account">
                <NotificationsPopover role={role} />
                <button className="profile" aria-label="Profile and navigation" onClick={() => show('menu')}>
                  <b>{initials}</b><ChevronDown size={16} />
                </button>
                <button className="icon menu" aria-label="Menu" onClick={() => show('menu')}><Menu /></button>
              </div>
            </div>
          </header>
          {panel === 'menu' && (
            <Dialog title={user!.full_name} close={() => show(undefined)}>
              <div className="stack">
                <div className="quick ops account-links">
                  {items.map(({ icon: Icon, label, path }) => (
                    <button key={path} onClick={() => go(path)}><Icon size={19} />{label}</button>
                  ))}
                </div>
                <button className="secondary" onClick={async () => { await signOut(); go('/') }}>
                  <LogOut size={18} />Sign out
                </button>
              </div>
            </Dialog>
          )}
          {panel === 'address' && (
            <Dialog title="Service address" close={() => show(undefined)}>
              <div className="stack">
                {addresses.map(item => <Option key={item.id} selected={item.id === address?.id}
                  choose={() => { select(item.id); show(undefined) }}>{addressLabel(item)}</Option>)}
                <button className="secondary" onClick={() => go('/customer/addresses')}>Manage addresses</button>
              </div>
            </Dialog>
          )}
        </div>
        <div className={onHome ? 'fixnow' : 'portal-page'}>
          <main className="container" id="main" tabIndex={-1}>
            <Suspense fallback={<p role="status">Loading…</p>}>
              <Transition key={pathname + search}>
                {lab === 'motion' ? <MotionLab /> : lab === 'design' ? <Design /> :
                  <Outlet context={{ addressId: address?.id }} />}
              </Transition>
            </Suspense>
          </main>
        </div>
      </div>
      {isDemo && <DemoNavigation role={role} lab={lab} />}
    </div>
  )
}
