import { useState } from 'react'
import { Check, CalendarDays, CircleCheck, MapPin, Star } from 'lucide-react'
import { useDataStore } from '@/stores/dataStore'
import { Activity } from './Activity'
import { DemoContact } from './TechnicianContact'
import { catalog, steps, stage } from './model'
import { useJobs } from './jobs'
import { Badge, Dialog } from './ui'
import { VisitForm, type BookProps } from './VisitForm'

type Close = { close: () => void }

// Only the demo entry point has access to the sample data store.
export function Book(props: BookProps) {
  const { categories, services, addresses, createBooking } = useDataStore()
  return <VisitForm {...props} options={{ categories, services, addresses }}
    actions={{ mode: 'demo', submit: createBooking }} />
}

export function Track({ id, close, fresh = false }: { id: string; fresh?: boolean } & Close) {
  const { approveEstimate, rejectEstimate, updateBookingStatus, processPayment, submitReview } = useDataStore()
  const j = useJobs().find(item => item.id === id)
  const record = useDataStore(state => state.bookings.find(item => item.id === id))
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
              {record && <DemoContact job={record} appliance={info.name} />}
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
              {!j.estimate && <div className="line"><span>Inspection fee</span><b>₹{j.inspection}</b></div>}
              {j.estimate && n >= 6 && <>
                <p>{j.estimate.diagnosis}</p>
                {j.estimate.items?.map(item => (
                  <div className="row between" key={item.id}>
                    <span>{item.description} × {item.quantity}</span>₹{item.total_price.toLocaleString('en-IN')}
                  </div>
                ))}
                <div className="line"><strong>Total including inspection</strong><strong>₹{j.estimate.total_amount}</strong></div>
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
            <button className="primary" onClick={() => {
              if (!processPayment(id, 'repair', 'cash')) setError('Payment unavailable. Check this booking again.')
            }}>Simulate cash payment · ₹{j.estimate?.total_amount}</button>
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
