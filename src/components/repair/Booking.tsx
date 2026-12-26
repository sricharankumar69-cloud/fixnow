import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ShieldCheck, CalendarDays, CircleCheck, MapPin, Star } from 'lucide-react'
import { useDataStore } from '@/stores/dataStore'
import { Activity } from './Activity'
import { Product } from './Art'
import { catalog, slots, day, dateKey, steps, stage, type Device } from './model'
import { addressLabel, useJobs } from './jobs'
import { Badge, Dialog, Option, Transition } from './ui'

type Close = { close: () => void }
export function Book({ device, searchTerm, initialAddress, close, created }: {
  searchTerm: string
  device: Device
  initialAddress: string
  created: (id: string) => void
} & Close) {
  const { categories, services, addresses, createBooking } = useDataStore()
  const navigate = useNavigate()
  const info = catalog[device]
  const [step, set] = useState(0),
    [issue, choose] = useState(
      info.issues.find((x) => x.toLowerCase().includes(searchTerm)) || info.issues[0],
    ),
    [addressId, setPlace] = useState(initialAddress || addresses[0]?.id)
  const [when, date] = useState(dateKey(1)),
    [slot, time] = useState(slots[0]),
    [note, type] = useState('')
  const titles = ['What’s wrong?', 'Schedule a visit', 'Review booking']
  const names = ['Problem', 'Visit', 'Review']
  const category = categories.find(item => item.slug === info.slug && item.is_active)
  const service = services.find(item => item.is_active && item.category_id === category?.id &&
    (device !== 'ac' || (item.slug === 'ac-power-jet') === (issue === 'Needs cleaning')))
  const address = addresses.find(item => item.id === addressId)
  const cost = service?.base_inspection_fee
  function next() {
    if (step < 2) return set(step + 1)
    if (!service || !address || !when || when < dateKey(0)) return
    const id = createBooking({
      serviceId: service.id,
      addressId: address.id,
      problemDescription: [issue, note.trim()].filter(Boolean).join('\n'),
      preferredDate: when,
      preferredTimeSlot: slot,
    })
    created(id)
  }
  if (!service) return <Dialog title="Service unavailable" close={close}>
    <p>Choose another repair service or try again later.</p>
  </Dialog>
  return (
    <Dialog title={titles[step]} close={close}>
      <div className="stepper">
        {names.map((x, i) => (
          <span
            className={i <= step ? 'reached' : ''}
            key={x}
            aria-current={step === i ? 'step' : undefined}
          >
            <b>{step > i ? <Check size={14} /> : i + 1}</b>
            {x}
          </span>
        ))}
      </div>
      <Transition key={step}>
        <div className="stack">
          <div className="summary row">
            <Product device={device} issue={issue} />
            <div>
              <h3>{info.name}</h3>
              <p>
                {step ? issue : 'Inspection visit'} · ₹{cost}
              </p>
            </div>
          </div>
          {step === 0 ? (
            <>
              <fieldset>
                <legend>Select a symptom</legend>
                <div className="options">
                  {[...info.issues, 'Something else'].map((x) => (
                    <Option key={x} selected={issue === x} choose={() => choose(x)}>
                      {x}
                    </Option>
                  ))}
                </div>
              </fieldset>
              <label className="field">
                Add details {issue === 'Something else' ? '' : '(optional)'}
                <textarea
                  rows={2}
                  placeholder="Describe what you noticed"
                  value={note}
                  maxLength={280}
                  onChange={(e) => type(e.target.value)}
                />
              </label>
            </>
          ) : step === 1 ? (
            <>
              <fieldset>
                <legend>Service address</legend>
                <div className="options">
                  {addresses.map((a) => (
                    <Option key={a.id} selected={a.id === addressId} choose={() => setPlace(a.id)}>
                      {addressLabel(a)}
                    </Option>
                  ))}
                </div>
                <button className="text" onClick={() => navigate('/customer/addresses')}>Manage addresses</button>
              </fieldset>
              <fieldset>
                <legend>Choose a day</legend>
                <div className="options three">
                  {[1, 2, 3].map((i) => (
                    <Option selected={dateKey(i) === when} choose={() => date(dateKey(i))} key={i}>
                      {day(i)}
                    </Option>
                  ))}
                </div>
              </fieldset>
              <label className="field">Visit date
                <input type="date" value={when} min={dateKey(0)} onChange={event => date(event.target.value)} />
              </label>
              <fieldset>
                <legend>Arrival window · IST</legend>
                <div className="options">
                  {slots.map((s) => (
                    <Option selected={slot === s} choose={() => time(s)} key={s}>
                      {s}
                    </Option>
                  ))}
                </div>
              </fieldset>
            </>
          ) : (
            <>
              <p className="row">
                <CalendarDays />
                {when} · {slot}
              </p>
              <p className="row">
                <MapPin />
                {address && addressLabel(address)}
              </p>
              {note && <p>{note}</p>}
              <div className="line">
                <span>Inspection fee</span>
                <strong>₹{cost}</strong>
              </div>
              <div className="row between">
                <span>Due now</span>
                <strong>₹0</strong>
              </div>
            </>
          )}
          <aside className="notice">
            <ShieldCheck />
            You approve parts and labour costs after inspection. This demo never dispatches a technician
            or takes payment.
          </aside>
        </div>
      </Transition>
      {step === 0 && <button className="text" onClick={() => navigate('/customer/book?category=' + info.slug + '&details=1')}>
        Detailed booking form
      </button>}
      <div className="actions">
        {step > 0 && (
          <button className="secondary" onClick={() => set(step - 1)}>
            Back
          </button>
        )}
        <button
          className="primary grow"
          disabled={(issue === 'Something else' && !note.trim()) ||
            (step > 0 && (!address || !when || when < dateKey(0)))}
          onClick={next}
        >
          {['Choose visit time', 'Review booking', 'Confirm demo booking'][step]}
        </button>
      </div>
    </Dialog>
  )
}

export function Track({ id, close, fresh = false }: { id: string; fresh?: boolean } & Close) {
  const { approveEstimate, rejectEstimate, updateBookingStatus, processPayment, submitReview } = useDataStore()
  const j = useJobs().find(item => item.id === id)
  const [error, setError] = useState('')
  const [cancel, ask] = useState(false),
    [rating, rate] = useState(0),
    [review, write] = useState('')
  if (!j) return <Dialog title="Booking unavailable" close={close}><p>Return to your bookings.</p></Dialog>
  const n = stage(j.status),
    info = catalog[j.device],
    completed = n === 9
  const idx = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  const active = idx.filter((i) => [1, 2, 4, 6, 9, n].includes(i))
  const title = cancel
    ? 'Cancel this booking?'
    : n < 0
      ? 'Booking cancelled'
      : completed
        ? 'Service summary'
        : fresh
          ? 'Demo booking confirmed'
          : 'Track booking'
  return (
    <Dialog title={title} close={close}>
      {cancel ? (
        <div className="stack">
          <p>
            This will remove your {info.name.toLowerCase()} visit ({j.when}, {j.slot}) from the demo
            queue.
          </p>
          <button className="primary" onClick={() => ask(false)}>
            Keep booking
          </button>
          <button
            className="danger"
            onClick={() => {
              updateBookingStatus(id, 'cancelled')
              ask(false)
            }}
          >
            Confirm cancellation
          </button>
        </div>
      ) : (
        <div className="stack">
          <div className="summary row">
            <Activity
              device={j.device}
              issue={!completed && n >= 0 ? j.issue : undefined}
              operation={j.status}
            />
            <div className="stack tight">
              <small>{j.reference}</small>
              <h3>
                {info.name} · {j.issue}
              </h3>
              <Badge job={j} />
            </div>
          </div>
          {j.note && <p>{j.note}</p>}
          <div className="stack tight">
            <p className="row meta">
              <CalendarDays />
              {j.when} · {j.slot}
            </p>
            <p className="row meta">
              <MapPin />
              {j.place}
            </p>
          </div>
          {n >= 0 && !completed && (
            <>
              {n >= 2 && (
                <div className="row between">
                  <strong>{j.technician?.profile?.full_name || 'Assigned technician'}</strong>
                  {j.technician?.profile?.phone && <a href={'tel:' + j.technician.profile.phone}>Call technician</a>}
                </div>
              )}
              <ol className="timeline">
                {active.map((i) => (
                  <li
                    key={i}
                    className={i < n ? 'past' : i === n ? 'now' : ''}
                    aria-current={i === n ? 'step' : undefined}
                  >
                    <b>{i < n && <Check size={14} />}</b>
                    {steps[i][1]}
                  </li>
                ))}
              </ol>
              {n < 6 && <small>Demo status changes when you advance the job in Technician view.</small>}
            </>
          )}
          {n >= 0 && (
            <section className="stack tight">
              <div className="line"><span>Inspection fee · separate</span><b>₹{j.inspection}</b></div>
              {j.estimate && n >= 6 && <>
                <p>{j.estimate.diagnosis}</p>
                {j.estimate.items?.map(item => (
                  <div className="row between" key={item.id}>
                    <span>{item.description} × {item.quantity}</span>₹{item.total_price.toLocaleString('en-IN')}
                  </div>
                ))}
                <div className="line"><strong>Repair estimate</strong><strong>₹{j.estimate.total_amount}</strong></div>
              </>}
            </section>
          )}
          {n === 6 && j.estimate?.status === 'pending' && <>
            <button className="primary" onClick={() => approveEstimate(id)}>Approve estimate</button>
            <button className="secondary" onClick={() => updateBookingStatus(id, 'inspection_started')}>
              Request a revised estimate
            </button>
            <button className="danger" onClick={() => rejectEstimate(id)}>Reject estimate and cancel</button>
          </>}
          {n === 8 && j.estimate?.status === 'approved' && !j.payment && <>
            {(['online', 'cash'] as const).map(method => (
              <button key={method} className={method === 'online' ? 'primary' : 'secondary'}
                onClick={() => {
                  if (!processPayment(id, 'repair', method)) setError('Payment unavailable. Check this booking again.')
                }}>Simulate {method} payment · ₹{j.estimate?.total_amount}</button>
            ))}
            {error && <p role="alert">{error}</p>}
          </>}
          {completed && j.payment && (
            <p className="row ok"><CircleCheck />Demo payment recorded · ₹{j.payment.amount}</p>
          )}
          {completed && j.technicianId && (j.review ? (
            <p>Rated {j.review.rating}/5 · {j.review.comment}</p>
          ) : (
            <>
              <h3>How was the service?</h3>
              <div className="row stars">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button
                    key={i}
                    aria-label={i + ' stars'}
                    aria-pressed={rating === i}
                    onClick={() => rate(i)}
                  >
                    <Star fill={rating >= i ? '#ffb630' : 'none'} />
                  </button>
                ))}
              </div>
              <label className="field">
                Feedback (optional)
                <input value={review} maxLength={120} onChange={(e) => write(e.target.value)} />
              </label>
              <button
                disabled={!rating}
                className="secondary"
                onClick={() => submitReview(id, j.technicianId!, rating, review)}
              >
                Save review
              </button>
            </>
          ))}
          {n >= 0 && n < 5 && (
            <button className="danger" onClick={() => ask(true)}>
              Cancel booking
            </button>
          )}
          <button className="secondary" onClick={close}>
            Done
          </button>
        </div>
      )}
    </Dialog>
  )
}
