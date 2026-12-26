import { useState } from 'react'
import { BadgeCheck, Copy, MapPin, MessageCircle, Phone } from 'lucide-react'
import { INSTANT } from './InstantInspection'
import type { Visit } from './operations'
import type { Booking } from '@/types/database'
import { stage } from './model'

type BookingDetails = Pick<Visit, 'ref' | 'appliance' | 'service' | 'problem' | 'date' | 'slot'>
// In the offline demo, acceptBooking moves straight to technician_assigned.
export function DemoContact({ job, appliance }: { job: Booking; appliance?: string }) {
  const tech = job.technician
  if (stage(job.status) < 2 || job.status === 'completed' || tech?.approval_status !== 'approved' ||
    !tech.profile?.is_active || job.technician_id !== tech.id) return null
  return <TechnicianContact key={job.id + tech.id} demo name={tech.profile.full_name}
    specialty={tech.bio} phone={tech.profile.phone} booking={{
      ref: job.booking_ref, problem: job.problem_description, date: job.preferred_date,
      slot: job.preferred_time_slot, appliance: appliance ?? job.service?.category?.name ?? null,
      service: job.service?.name ?? null,
    }} />
}

type Props = {
  name: string
  phone: string | null
  specialty: string | null
  booking: BookingDetails
  demo?: boolean
}

// Registration uses ten-digit Indian mobile numbers. Never pass unvalidated
// profile text to the dialler or allow it to change the WhatsApp URL.
function mobile(phone: string | null) {
  const match = /^(?:\+?91)?([6-9]\d{9})$/.exec(phone?.replace(/[\s()-]/g, '') ?? '')
  return match ? '91' + match[1] : null
}

function message(name: string, b: BookingDetails) {
  const instant = b.slot === INSTANT
  return [
    'Hi ' + name + ', I’m following up on my FixNow booking ' + b.ref + '.',
    'Appliance · ' + (b.appliance || b.service || 'Appliance repair'),
    'Problem · ' + b.problem.trim(),
    instant ? 'Visit · Instant inspection' : 'Scheduled visit · ' + b.date + ' · ' + b.slot + ' IST',
    'Could you let me know your estimated arrival time? Thank you!',
  ].join('\n')
}

export function TechnicianContact({ name, phone, specialty, booking, demo }: Props) {
  const number = mobile(phone)
  const [editing, edit] = useState(false)
  return <section className="tech-contact stack" aria-label="Your technician">
    <div className="row">
      <span className="tech-initial" aria-hidden="true">{Array.from(name.trim())[0]?.toUpperCase()}</span>
      <div className="min-w-0">
        <small className="tech-verified"><BadgeCheck size={16} aria-hidden="true" />
          {demo ? 'Demo technician' : 'Verified technician'}</small>
        <h3>{name}</h3>
        <p className="meta">{specialty || 'Specialization unavailable'}</p>
        {number && <strong>+91 {number.slice(2, 7)} {number.slice(7)}</strong>}
      </div>
    </div>
    {number ? <>
      <div className="tech-actions">
        {demo ? <button className="primary" disabled><Phone size={17} />Call Technician</button> :
          <a className="primary" href={'tel:+' + number}><Phone size={17} aria-hidden="true" />Call Technician</a>}
        <button type="button" className="tech-chat" aria-expanded={editing} onClick={() => edit(!editing)}>
          <MessageCircle size={18} aria-hidden="true" />{editing ? 'Close draft' : 'WhatsApp'}
        </button>
      </div>
      {demo && <small>Preview only. Calls, location and sending are off in demo mode.</small>}
      {editing && <Draft initial={message(name, booking)} number={number} instant={booking.slot === INSTANT} demo={demo} />}
    </> : <p role="status">Phone unavailable. Use “Report a problem” in this booking if you need help.</p>}
  </section>
}

// The draft, address and one-time pin live only in this open editor.
function Draft({ initial, number, instant, demo }: {
  initial: string; number: string; instant: boolean; demo?: boolean
}) {
  const [text, update] = useState(initial)
  const [pin, setPin] = useState('')
  const [address, setAddress] = useState('')
  const [locating, locate] = useState(false)
  const [notice, inform] = useState('')
  const full = [text.trim(), pin && 'My location · ' + pin, address.trim() && 'Address · ' + address.trim()]
    .filter(Boolean).join('\n')
  const url = 'https://wa.me/' + number + '?text=' + encodeURIComponent(full)
  function requestPin() {
    const unavailable = () => {
      locate(false)
      inform('Location unavailable. Enter an address or landmark below instead.')
    }
    if (!navigator.geolocation) return unavailable()
    locate(true)
    inform('Finding your location…')
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const point = coords.latitude.toFixed(5) + ',' + coords.longitude.toFixed(5)
      setPin('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(point))
      inform('')
      locate(false)
    }, unavailable, { timeout: 10000, maximumAge: 0, enableHighAccuracy: true })
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(full)
      inform('Message copied.')
    } catch {
      inform('Copy unavailable. Select the message text to copy it manually.')
    }
  }
  return <div className="stack tech-draft">
    <label className="field">Message to technician
      <textarea rows={7} value={text} onChange={e => update(e.target.value)} />
    </label>
    {instant && !demo && <div className="stack tight">
      <strong>Optional directions</strong>
      <small>Add a one-time map pin to this draft or type an address. No live tracking.</small>
      {pin ? <>
        <small>{pin}</small>
        <button type="button" className="secondary" onClick={() => setPin('')}>Remove location</button>
      </> : <button type="button" className="secondary" onClick={requestPin} disabled={locating}>
        <MapPin size={17} aria-hidden="true" />Add my current location
      </button>}
      <label className="field">Address or landmark
        <input autoComplete="off" placeholder="Enter manually" value={address}
          onChange={e => setAddress(e.target.value)} maxLength={300} />
      </label>
    </div>}
    <small role="status">{notice}</small>
    {!demo && <>
      <small>Opening WhatsApp shares this draft with WhatsApp. Review it there before sending.</small>
      {url.length > 2000 ? <small>Shorten the message or copy it to avoid a long link.</small> :
        text.trim() && !locating && <a className="tech-chat" href={url} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={18} aria-hidden="true" />Open WhatsApp
        </a>}
      <small>WhatsApp unavailable? Call instead or copy your message.</small>
      <button type="button" className="secondary" disabled={!text.trim() || locating} onClick={copy}>
        <Copy size={17} aria-hidden="true" />Copy message
      </button>
    </>}
  </div>
}
