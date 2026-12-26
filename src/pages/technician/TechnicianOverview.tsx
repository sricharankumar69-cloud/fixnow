import { useCurrentTechnician } from './useCurrentTechnician';
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Clock3, CalendarCheck, Wallet, Star, ClipboardList, Check } from 'lucide-react'
import { useDataStore } from '@/stores/dataStore'
import { useAuthStore } from '@/stores/authStore'
import { estimateTotal } from '@/lib/estimate'
import { Product } from '@/components/repair/Art'
import { catalog, stage } from '@/components/repair/model'
import { useJobs, type Job } from '@/components/repair/jobs'
import { Dialog, Blank, Badge } from '@/components/repair/ui'

const tasks = [
  'Confirm the reported issue',
  'Record inspection findings',
  'Check which parts are needed',
]
function Visit({ j, close }: { j: Job; close: () => void }) {
  const { updateBookingStatus, submitEstimate } = useDataStore()
  const [labour, pay] = useState('350')
  const [parts, price] = useState('0')
  const [part, name] = useState('')
  const [advice, update] = useState('')
  const [checks, setChecks] = useState(tasks.map(() => false))
  const [review, ask] = useState(false)
  const n = stage(j.status)
  const advance = (status: Job['status']) => updateBookingStatus(j.id, status)
  const items: Parameters<typeof submitEstimate>[0]['items'] = [
    { itemType: 'labour', description: 'Labour', quantity: 1, unitPrice: Number(labour) },
  ]
  if (Number(parts) > 0) items.push({ itemType: 'spare_part', description: part.trim(), quantity: 1, unitPrice: Number(parts) })
  const amount = estimateTotal([{ quantity: 1, unitPrice: j.inspection }, ...items])
  return (
    <Dialog title={catalog[j.device].name + ' visit'} close={close}>
      <div className="stack">
        <div className="summary row">
          <Product device={j.device} issue={n < 9 ? j.issue : undefined} />
          <div>
            <small>{j.reference}</small>
            <h3>{j.issue}</h3>
            <Badge job={j} />
          </div>
        </div>
        {j.note && <p>{j.note}</p>}
        <p className="row">
          <MapPin />
          {j.place}
        </p>
        <p className="row">
          <Clock3 />
          {j.when} · {j.slot}
        </p>
        {n === 2 && (
          <button className="primary" onClick={() => advance('technician_on_way')}>
            Start trip
          </button>
        )}
        {n === 3 && (
          <button className="primary" onClick={() => advance('technician_arrived')}>
            Mark arrival
          </button>
        )}
        {n === 4 && (
          <button className="primary" onClick={() => advance('inspection_started')}>
            Begin inspection
          </button>
        )}
        {n === 5 && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              if (!j.technicianId || !advice.trim() || amount === null || (+parts > 0 && !part.trim())) return
              submitEstimate({ bookingId: j.id, technicianId: j.technicianId, diagnosis: advice.trim(), items })
            }}
          >
            <h3>Inspection checklist</h3>
            {tasks.map((t, i) => (
              <label className="check" key={t}>
                <input
                  type="checkbox"
                  checked={checks[i]}
                  required
                  onChange={() => setChecks(checks.map((c, k) => (i === k ? !c : c)))}
                />
                {t}
              </label>
            ))}
            <label className="field">
              Findings for this draft
              <textarea
                rows={2}
                required
                maxLength={300}
                value={advice}
                onChange={(e) => update(e.target.value)}
              />
            </label>
            <div className="duo">
              <label className="field">
                Labour (₹)
                <input
                  type="number"
                  required
                  min="0"
                  max="99999999.99"
                  step="0.01"
                  value={labour}
                  onChange={(e) => pay(e.target.value)}
                />
              </label>
              <label className="field">
                Parts (₹)
                <input
                  type="number"
                  required
                  min="0"
                  max="99999999.99"
                  step="0.01"
                  value={parts}
                  onChange={(e) => price(e.target.value)}
                />
              </label>
            </div>
            {+parts > 0 && (
              <label className="field">
                Part name
                <input
                  maxLength={45}
                  required
                  pattern=".*\S.*"
                  value={part}
                  onChange={(e) => name(e.target.value)}
                />
              </label>
            )}
            <p>
              Inspection · ₹{j.inspection} included<br />
              Repair estimate · {amount === null ? 'Check the amounts' : '₹' + amount}
            </p>
            <button className="primary" disabled={amount === null || !advice.trim() || (+parts > 0 && !part.trim())}>
              Send demo estimate
            </button>
          </form>
        )}
        {n === 6 && (
          <div className="notice">
            Waiting for approval. Open My bookings in Customer view to review this estimate.
          </div>
        )}
        {n === 7 && (
          <button className="primary" onClick={() => advance('repair_in_progress')}>
            Begin approved repair
          </button>
        )}
        {n === 8 && (
          <>
            <label className="check">
              <input type="checkbox" checked={review} onChange={() => ask(!review)} />
              Work and final test complete
            </label>
            <p className="notice">Collect the approved total in cash after testing. In the demo, record it in My bookings.</p>
            <button className="primary" disabled={!review} onClick={close}>Finish visit</button>
          </>
        )}
        {n === 9 && (
          <p className="row ok">
            <Check />
            Demo job marked complete
          </p>
        )}
        <button className="secondary" onClick={close}>
          Close visit
        </button>
      </div>
    </Dialog>
  )
}
export default function TechnicianOverview() {
  const navigate = useNavigate()
  const user = useAuthStore(state => state.user)
  const { payments, acceptBooking, toggleTechnicianOnline } = useDataStore()
  const tech = useCurrentTechnician()
  const jobs = useJobs()
  const [pick, select] = useState('')
  const [reject, skip] = useState('')
  const [declined, decline] = useState<string[]>([])
  const [list, view] = useState('Active')
  if (tech?.approval_status !== 'approved') return <p role="status">An approved technician profile is required to take jobs.</p>
  const online = tech.is_online
  const pending = jobs.filter(j => [0, 1].includes(stage(j.status)) && !declined.includes(j.id))
  const assigned = jobs.filter(j => j.technicianId === tech.id)
  const active = assigned.filter(j => stage(j.status) > 1 && stage(j.status) < 9)
  const shown = list === 'Active' ? active : assigned.filter(j => j.status === 'completed')
  const visit = assigned.find(j => j.id === pick)
  const paid = payments.filter(payment => payment.payment_status === 'completed' &&
    assigned.some(job => job.id === payment.booking_id))
  const gross = paid.reduce((sum, payment) => sum + payment.amount, 0)
  return (
    <>
      <div className="row between wrap page-heading">
        <div>
          <p className="kicker">Technician · Demo shift</p>
          <h1>{user?.full_name.split(' ')[0]}’s workday</h1>
        </div>
        <button
          role="switch"
          aria-label="Available for jobs"
          aria-checked={online}
          className="toggle"
          onClick={() => toggleTechnicianOnline(tech.id)}
        >
          <i />
          {online ? 'Online' : 'Offline'}
        </button>
      </div>
      <div className="metrics surface">
        {(
          [
            [CalendarCheck, 'Active jobs', active.length],
            [Wallet, 'Payments', '₹' + gross.toLocaleString('en-IN')],
            [Star, 'Rating', tech.rating_avg + ' / 5'],
          ] as const
        ).map(([Glyph, t, v]) => {
          return (
            <button key={t} onClick={() => navigate(t === 'Active jobs' ? '/technician/active' : t === 'Rating' ? '/technician/reviews' : '/technician/earnings')}>
              <Glyph />
              <span>{String(t)}</span>
              <b>{String(v)}</b>
            </button>
          )
        })}
      </div>
      <div className="split section tech">
        <section>
          <div className="row section-title">
            <h2>New requests</h2>
            <span className="badge">{online ? pending.length : 0}</span>
          </div>
          <div className="stack">
            {online && pending.length ? (
              pending.map((j) => (
                <div key={j.id} className="surface pad stack">
                  <div className="row">
                    <div className="job-art">
                      <Product device={j.device} issue={j.issue} />
                    </div>
                    <div>
                      <small>{j.reference}</small>
                      <h3>{catalog[j.device].name}</h3>
                      <p>{j.issue}</p>
                    </div>
                  </div>
                  <div className="stack tight">
                    <p className="row meta">
                      <MapPin />
                      {j.place}
                    </p>
                    <p className="row meta">
                      <Clock3 />
                      {j.when} · {j.slot}
                    </p>
                  </div>
                  <div className="row between line">
                    <span>Inspection fee</span>
                    <strong>₹{j.inspection}</strong>
                  </div>
                  <div className="row">
                    <button className="secondary grow" onClick={() => skip(j.id)}>
                      Decline
                    </button>
                    <button
                      className="primary grow"
                      onClick={() =>
                        acceptBooking(j.id, tech.id)
                      }
                    >
                      Accept job
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <Blank>
                {online
                  ? 'No open requests. Try booking a visit in Customer view.'
                  : 'Go online to see new requests.'}
              </Blank>
            )}
          </div>
        </section>
        <section>
          <div className="row between wrap section-title">
            <h2>My jobs</h2>
            <div className="seg">
              {['Active', 'Completed'].map((t) => (
                <button key={t} aria-pressed={list === t} onClick={() => view(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="surface stack pad">
            {shown.map((j) => (
              <article className="stack job-item" key={j.id}>
                <div className="row between wrap">
                  <strong>{j.reference}</strong>
                  <Badge job={j} />
                </div>
                <h3>
                  {catalog[j.device].name} · {j.issue}
                </h3>
                <div className="stack tight">
                  <p className="row meta">
                    <MapPin />
                    {j.place}
                  </p>
                  <p className="row meta">
                    <Clock3 />
                    {j.when} · {j.slot}
                  </p>
                </div>
                <button className="secondary" onClick={() => select(j.id)}>
                  <ClipboardList size={18} />
                  Open visit
                </button>
              </article>
            ))}
            {!shown.length && <Blank>No jobs here yet.</Blank>}
          </div>
        </section>
      </div>
      {visit && <Visit key={visit.id} j={visit} close={() => select('')} />}
      {reject && (
        <Dialog title="Decline request?" close={() => skip('')}>
          <div className="stack">
            <p>
              {pending.find(job => job.id === reject)?.reference} will leave your queue. The customer request stays open for another technician.
            </p>
            <button
              className="danger"
              onClick={() => {
                decline([...declined, reject])
                skip('')
              }}
            >
              Decline request
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
