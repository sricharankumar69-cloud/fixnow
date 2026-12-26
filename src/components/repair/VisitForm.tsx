import { useRef, useState } from 'react'
import type { BookingOptions, NewAddress, VisitAddress, VisitRequest } from '@/lib/customerBookings'
import { InstantInspection, useVisitTime } from './InstantInspection'
import { VisitAddressForm } from './VisitAddressForm'
import { useNavigate } from 'react-router-dom'
import { Check, ShieldCheck, CalendarDays, MapPin } from 'lucide-react'
import { Product } from './Art'
import { catalog, slots, day, dateKey, type Device } from './model'
import { addressLabel } from './addressLabel'
import { Dialog, Option, Transition } from './ui'

type Close = { close: () => void }
export type BookProps = Close & {
  searchTerm: string
  device: Device
  initialAddress: string
  created: (id: string) => void
}

type VisitActions =
  | { mode: 'demo'; submit: (request: VisitRequest) => string }
  | {
      mode: 'account'
      submit: (id: string, request: VisitRequest) => Promise<string>
      saveAddress: (input: NewAddress) => Promise<VisitAddress>
    }

export function VisitForm({ device, searchTerm, initialAddress, close, created, options, actions }: BookProps & {
  options: BookingOptions
  actions: VisitActions
}) {
  const { categories, services, addresses } = options
  const [addingAddress, add] = useState(addresses.length === 0)
  const [selectedService, select] = useState('')
  const [preview, setPreview] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [error, setError] = useState('')
  const [savingAddress, setSavingAddress] = useState(false)
  const [busy, setBusy] = useState(false)
  const sending = useRef(false)
  const attempt = useRef<{ id: string; details: string } | null>(null)
  const navigate = useNavigate()
  const info = catalog[device]
  const [step, set] = useState(0),
    [issue, choose] = useState(
      info.issues.find((x) => x.toLowerCase().includes(searchTerm)) || info.issues[0],
    ),
    [addressId, setPlace] = useState(initialAddress || addresses[0]?.id)
  const { when, date, slot, time, instant, toggle } = useVisitTime()
  const [note, type] = useState('')
  const invalidDate = !instant && (!when || when < dateKey(0))
  const titles = ['What’s wrong?', 'Schedule a visit', 'Review booking']
  const names = ['Problem', 'Visit', 'Review']
  const category = categories.find(item => item.slug === info.slug && item.is_active)
  const choices = services.filter(item => item.is_active && item.category_id === category?.id)
  const suggested = choices.find(item =>
    device !== 'ac' || (item.slug === 'ac-power-jet') === (issue === 'Needs cleaning'))
  const service = actions.mode === 'demo' ? suggested :
    choices.find(item => item.id === selectedService) ?? suggested ?? choices[0]
  const address = addresses.find(item => item.id === addressId)
  const cost = service?.base_inspection_fee
  async function next() {
    if (sending.current) return
    if (step < 2) return set(step + 1)
    if (!service || !address || invalidDate) return
    const request = {
      serviceId: service.id,
      addressId: address.id,
      problemDescription: [issue, note.trim()].filter(Boolean).join('\n'),
      preferredDate: when,
      preferredTimeSlot: slot,
    }
    if (actions.mode === 'demo') return created(actions.submit(request))

    sending.current = true
    setBusy(true)
    setError('')
    try {
      // An interrupted response may follow a successful insert. Reuse its ID on retry.
      const details = JSON.stringify(request)
      if (attempt.current?.details !== details) {
        attempt.current = { id: crypto.randomUUID(), details }
      }
      created(await actions.submit(attempt.current.id, request))
    } catch {
      setError('Booking not confirmed. Retry here or check recent bookings before starting again.')
    } finally {
      sending.current = false
      setBusy(false)
    }
  }
  if (!service) return <Dialog title="Service unavailable" close={close}>
    <p>Choose another repair service or try again later.</p>
  </Dialog>
  return (
    <Dialog title={titles[step]} close={close} busy={busy || savingAddress}>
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
          <div className="summary row" onAnimationEnd={event => {
            if (event.animationName === 'fix-spark') setPreview(false)
          }}>
            <Product device={device} animate={step === 0 && preview} issue={step === 0 && preview ? undefined : issue} />
            <div>
              <h3>{info.name}</h3>
              {actions.mode === 'account' && <p>{service.name}</p>}
              <p>
                {step ? issue : 'Inspection visit'} · ₹{cost}
              </p>
            </div>
          </div>
          {step === 0 ? (
            <>
              {actions.mode === 'account' && choices.length > 1 && (
                <label className="field">Repair service
                  <select value={service.id} onChange={event => select(event.target.value)}>
                    {choices.map(item => <option key={item.id} value={item.id}>
                      {item.name} · ₹{item.base_inspection_fee}
                    </option>)}
                  </select>
                </label>
              )}
              <fieldset>
                <legend>Select a symptom</legend>
                <div className="options">
                  {[...info.issues, 'Something else'].map((x) => (
                    <Option key={x} selected={issue === x} choose={() => { setPreview(false); choose(x) }}>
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
                {actions.mode === 'demo' ? (
                  <button className="text" onClick={() => navigate('/customer/addresses')}>Manage addresses</button>
                ) : addingAddress ? (
                  <VisitAddressForm cancel={addresses.length ? () => add(false) : undefined}
                    save={async input => {
                      setSavingAddress(true)
                      try {
                        const saved = await actions.saveAddress(input)
                        setPlace(saved.id)
                        add(false)
                      } finally {
                        setSavingAddress(false)
                      }
                    }} />
                ) : <button className="text" onClick={() => add(true)}>Add address</button>}
              </fieldset>
              <InstantInspection selected={instant} toggle={toggle} />
              <fieldset>
                <legend>Choose a day</legend>
                <div className="options three">
                  {[1, 2, 3].map((i) => (
                    <Option selected={!instant && dateKey(i) === when} choose={() => date(dateKey(i))} key={i}>
                      {day(i)}
                    </Option>
                  ))}
                </div>
              </fieldset>
              <label className="field">Visit date
                <input type="date" value={when} disabled={instant} min={dateKey(0)} onChange={event => date(event.target.value)} />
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
                {instant ? 'Instant inspection · Earliest available' : when + ' · ' + slot}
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
            {actions.mode === 'demo'
              ? 'You approve parts and labour costs after inspection. This demo never dispatches a technician or takes payment.'
              : 'Pay your technician in cash after repair. The approved total includes inspection. Your visit time is a preference.'}
          </aside>
        </div>
      </Transition>
      {error && <p className="warn" role="alert">{error}</p>}
      {step === 0 && actions.mode === 'demo' && <button className="text" onClick={() => navigate('/customer/book?category=' + info.slug + '&details=1')}>
        Detailed booking form
      </button>}
      <div className="actions">
        {step > 0 && (
          <button className="secondary" disabled={busy || savingAddress} onClick={() => {
            setError('')
            setPreview(false)
            set(step - 1)
          }}>
            Back
          </button>
        )}
        <button
          className="primary grow"
          disabled={busy || (step === 1 && addingAddress && actions.mode === 'account') ||
            (issue === 'Something else' && !note.trim()) ||
            (step > 0 && (!address || invalidDate))}
          onClick={next}
        >
          {busy ? 'Requesting visit…' : ['Choose visit time', 'Review booking',
            actions.mode === 'demo' ? 'Confirm demo booking' : 'Request visit'][step]}
        </button>
      </div>
    </Dialog>
  )
}
