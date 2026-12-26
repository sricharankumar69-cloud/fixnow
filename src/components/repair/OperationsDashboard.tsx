import { INSTANT } from './InstantInspection'
import { useEffect, useState } from 'react'
import { CalendarCheck, Wallet, CircleAlert } from 'lucide-react'
import type { Profile } from '@/types/database'
import { Dialog } from './ui'
import { Product } from './Art'
import { supported, categorySlug } from './model'
import { VisitActions } from './VisitActions'
import { TechnicianContact } from './TechnicianContact'
import { disputed, status, money, useOperations, type Technician, type Action } from './operations'

function Application({ tech, act }: { tech: Technician; act: Action }) {
  const [checked, check] = useState(false)
  const [specialty, change] = useState(tech.specialty ?? '')
  const [note, write] = useState('')
  return <div className="stack visit-detail">
    <p>{tech.email} · {tech.phone}</p>
    <p>{tech.experience} years of experience · {tech.radius} km radius</p>
    <p>{tech.bio || 'No specialties supplied'}</p>
    <p>Current status · {tech.status}</p>
    {tech.note && <p>Last review · {tech.note}</p>}
    <label className="field">Review note
      <textarea placeholder="Record what you checked. Omit ID numbers." value={note} maxLength={500}
        onChange={e => write(e.target.value)} />
    </label>
    <label className="field">Public specialization
      <input value={specialty} maxLength={100} placeholder="e.g. AC & refrigeration"
        onChange={e => change(e.target.value)} />
      <small>Shown to customers after acceptance. Omit private details.</small>
    </label>
    <label className="row">
      <input type="checkbox" checked={checked} onChange={e => check(e.target.checked)} />
      I checked the name, registered phone and trade credentials offline.
    </label>
    <div className="actions">
      <button className="primary" disabled={!checked || note.trim().length < 3 || specialty.trim().length < 2}
        onClick={() => act(tech.status === 'approved' ? 'recheck' : 'approve', {
          note, verified: checked, review: { name: tech.name, phone: tech.phone, specialty: specialty.trim() },
        })}>{tech.status === 'approved' ? 'Verify updated details' : 'Approve technician'}</button>
      <button className="danger" disabled={note.trim().length < 3}
        onClick={() => act(tech.status === 'approved' ? 'suspend' : 'reject', { note })}>
        {tech.status === 'approved' ? 'Suspend' : 'Reject application'}
      </button>
    </div>
  </div>
}

export function Operations({ user, operations }: { user: Profile; operations: ReturnType<typeof useOperations> }) {
  const { board, refresh, actions, stale, busy, error, clear } = operations
  const [selected, choose] = useState('')
  const [filter, show] = useState('All')
  const [search, setSearch] = useState('')
  const admin = user.role === 'admin'
  const worker = user.role === 'technician'
  useEffect(() => {
    if (selected && board && !board.visits.some(v => v.id === selected) &&
      !board.team.some(t => t.id === selected)) choose('')
  }, [board, selected])
  if (!board || stale) return <section className="surface stack pad">
    <p role="status">{stale ? 'Updates unavailable. Refresh to see current bookings.' : 'Loading bookings…'}</p>
    {stale && <button className="secondary" onClick={refresh}>Refresh bookings</button>}
  </section>
  const { visits, team } = board
  const mine = worker ? team[0] : undefined
  const visit = visits.find(v => v.id === selected)
  const applicant = admin && team.find(t => t.id === selected)
  const closed = visits.filter(v => ['completed', 'cancelled'].includes(v.status))
  const cases = visits.filter(disputed)
  const cash = closed.reduce((sum,v) => sum + (v.confirmed ? v.estimate?.total ?? 0 : 0), 0)
  const filtered = visits.filter(v => {
    if (filter === 'History' && !closed.includes(v)) return false
    if (filter === 'Active' && closed.includes(v)) return false
    if (filter === 'Disputes' && !disputed(v)) return false
    return [v.ref, v.service, v.contact.customer, v.contact.technician].join(' ').toLowerCase().includes(search.toLowerCase().trim())
  })
  const select = (id: string) => { clear(); choose(id) }
  return <>
    {(worker || admin) && <>
      <div className="row between wrap page-heading">
        <div>
          <p className="kicker">{admin ? 'Administrator' : 'Technician'} · {user.full_name}</p>
          <h1>{admin ? 'Operations overview' : user.full_name.split(' ')[0] + '’s workday'}</h1>
        </div>
        {mine?.status === 'approved' && <button role="switch" aria-label="Available for jobs"
          aria-checked={mine.online} className="toggle" disabled={busy}
          onClick={() => actions(mine)(mine.online ? 'offline' : 'available')}>
          <i />{mine.online ? 'Online' : 'Offline'}
        </button>}
      </div>
      {worker && mine?.status !== 'approved' && <div className="notice" role="status">
        Application · {mine?.status ?? 'unavailable'}. Approval is required to receive assignments.
      </div>}
      <div className="metrics surface">
        <button onClick={() => show('Active')}><CalendarCheck /><span>Active jobs</span><b>{visits.length - closed.length}</b></button>
        <button onClick={() => show('History')}><Wallet /><span>Confirmed cash</span><b>{money(cash)}</b></button>
        <button onClick={() => show('Disputes')}><CircleAlert /><span>Disputes</span><b>{cases.length}</b></button>
      </div>
    </>}
    {error && !visit && !applicant && <p role="alert">{error}</p>}
    <div className={admin ? 'split admin' : 'stack'}>
      <section className="stack min-w-0">
        <div className="row between wrap">
          <h2>{worker ? 'My jobs' : 'Recent bookings'}</h2>
          <button className="secondary" onClick={refresh}>Refresh bookings</button>
        </div>
        <div className="row wrap between">
          <div className="seg">
            {['All','Active','History','Disputes'].map(item => <button key={item}
              aria-pressed={filter === item} onClick={() => show(item)}>{item}</button>)}
          </div>
          <label className="field"><input type="search" aria-label="Search bookings" placeholder="Search bookings"
            value={search} onChange={e => setSearch(e.target.value)} /></label>
        </div>
        {filtered.map(v => <article className="surface job visit-card" key={v.id}>
          <div className="job-art"><Product device={supported.find(d => categorySlug(d) === v.slug) ?? 'tools'} /></div>
          <div className="stack tight min-w-0">
            <h3>{v.service || 'Appliance repair'}</h3>
            <small className="break-all">{v.ref}</small>
            <span className="badge">{status(v)}</span>
            <span className="meta">{v.date} · {v.slot === INSTANT ? <strong className="instant-label">{INSTANT}</strong> : v.slot + ' IST'}</span>
            <span>{v.contact.city}{v.contact.technician ? ' · ' + v.contact.technician : ''}</span>
          </div>
          <button className="secondary" onClick={() => select(v.id)}>View booking</button>
        </article>)}
        {!filtered.length && <p className="surface pad">No matching bookings.</p>}
      </section>
      {admin && <section className="surface stack pad min-w-0">
        <h2>Technicians</h2>
        {!team.length && <p>No applications yet.</p>}
        {team.map(t => <div key={t.id} className="line wrap">
          <div><strong>{t.name}</strong><p>{t.status} · {t.online ? 'Online' : 'Offline'}</p></div>
          <button className="secondary" onClick={() => select(t.id)}>Review</button>
        </div>)}
      </section>}
    </div>
    {(visit || applicant) && <Dialog busy={busy} title={visit ? status(visit) : applicant ? applicant.name : 'Review'}
      close={() => select('')}>
      {error && <p role="alert" className="warn">{error}</p>}
      <fieldset className="stack" disabled={busy}>
        {visit && user.role === 'customer' && visit.accepted && visit.contact.technician &&
          !closed.includes(visit) && <TechnicianContact
            key={JSON.stringify([visit.id, visit.accepted, visit.contact.technician, visit.contact.technicianPhone])}
            name={visit.contact.technician} specialty={visit.contact.specialty} phone={visit.contact.technicianPhone}
            booking={visit} />}
        {visit && <VisitActions key={visit.id + visit.revision} visit={visit} team={team} role={user.role} act={actions(visit)} />}
        {applicant && <Application key={applicant.id + applicant.revision} tech={applicant} act={actions(applicant)} />}
      </fieldset>
    </Dialog>}
  </>
}
