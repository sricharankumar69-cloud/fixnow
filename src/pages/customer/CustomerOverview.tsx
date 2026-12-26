import { useState } from 'react'
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import { ChevronRight, Headphones, ShieldCheck, ReceiptText } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { Book, Track } from '@/components/repair/Booking'
import { ServiceFinder } from '@/components/repair/ServiceFinder'
import { Dialog, BookingRow, Blank } from '@/components/repair/ui'
import { categorySlug, supported, type Device } from '@/components/repair/model'
import type { AddressSelection } from '@/components/repair/DashboardLayout'
import { useJobs } from '@/components/repair/jobs'
import BookServicePage from './BookServicePage'
import MyBookingsPage from './MyBookingsPage'

export function CustomerBooking() {
  const [params] = useSearchParams()
  if (params.has('details') || params.has('location')) return <BookServicePage />
  const device = supported.find(item => categorySlug(item) === params.get('category'))
  return <div className="fixnow"><CustomerOverview initial={device} /></div>
}

export function CustomerHistory() {
  const [params] = useSearchParams()
  if (params.has('details')) return <MyBookingsPage />
  return <div className="fixnow"><CustomerOverview history /></div>
}

export default function CustomerOverview({ initial, history = false }: { initial?: Device; history?: boolean }) {
  const name = useAuthStore(state => state.user?.full_name.split(' ')[0])
  const { addressId } = useOutletContext<AddressSelection>()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const jobs = useJobs()
  const [device, pick] = useState(initial)
  const [query, search] = useState(params.get('q') ?? '')
  const [tracking, track] = useState('')
  const [fresh, confirm] = useState(false)
  const [cover, showCover] = useState(false)
  const [filter, setFilter] = useState('All')
  const active = jobs.find(job => !['cancelled', 'completed'].includes(job.status))
  const list = jobs.filter(job => filter === 'All' || (filter === 'Active'
    ? !['cancelled', 'completed'].includes(job.status) : job.status === 'completed'))
  function close() {
    pick(undefined)
    track('')
    confirm(false)
    if (initial || history) navigate('/customer', { replace: true })
  }
  return (
    <>
      <ServiceFinder name={name} pick={(item, term) => { pick(item); search(term) }} />
      <div className="split section">
        <section>
          <div className="row between section-title">
            <h2>Active booking</h2>
            <button className="text" onClick={() => navigate('/customer/bookings')}>All bookings</button>
          </div>
          {active ? (
            <div className="surface">
              <BookingRow job={active} action={() => track(active.id)} text="Track booking" />
            </div>
          ) : <Blank>No active bookings. Choose a service to start.</Blank>}
        </section>
        <section>
          <div className="row section-title"><h2>Quick access</h2></div>
          <div className="surface quick">
            <button onClick={() => showCover(true)}>
              <span className="tile mint"><ShieldCheck /></span>Warranties<ChevronRight className="end" />
            </button>
            <button onClick={() => navigate('/customer/payments')}>
              <span className="tile"><ReceiptText /></span>Invoices<ChevronRight className="end" />
            </button>
            <button onClick={() => navigate('/customer/support')}>
              <span className="tile gold"><Headphones /></span>Support<ChevronRight className="end" />
            </button>
          </div>
        </section>
      </div>
      {device && <Book device={device} searchTerm={query} initialAddress={addressId} close={close}
        created={id => { pick(undefined); confirm(true); track(id) }} />}
      {tracking && <Track id={tracking} fresh={fresh} close={() => history ? track('') : close()} />}
      {history && !tracking && (
        <Dialog title="My bookings" close={close}>
          <div className="stack">
            <div className="seg">
              {['All', 'Active', 'Completed'].map(option => (
                <button key={option} aria-pressed={filter === option} onClick={() => setFilter(option)}>{option}</button>
              ))}
            </div>
            {list.map(job => <div key={job.id} className="surface">
              <BookingRow job={job} action={() => track(job.id)}
                text={job.status === 'estimate_submitted' ? 'Review estimate' : 'View ' + job.reference} />
            </div>)}
            {!list.length && <Blank>No visits to show.</Blank>}
            <button className="secondary" onClick={() => navigate('/customer/bookings?details=1')}>Detailed booking history</button>
          </div>
        </Dialog>
      )}
      {cover && <Dialog title="Warranties" close={() => showCover(false)}>
        <div className="stack">
          <p>Contact support with your booking reference to check repair coverage.</p>
          {jobs.filter(job => job.status === 'completed').map(job => <BookingRow key={job.id} job={job} />)}
          <button className="primary" onClick={() => navigate('/customer/support')}>Contact support</button>
        </div>
      </Dialog>}
    </>
  )
}
