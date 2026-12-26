import { INSTANT } from './InstantInspection'
import { useState } from 'react'
import type { UserRole } from '@/types/database'
import { disputed, money, receipt, stamp, type Action, type Technician, type Visit } from './operations'

function EstimateForm({ inspection, act }: { inspection: number; act: Action }) {
  const [lines, change] = useState([0])
  const [total, update] = useState(inspection)
  function values(form: HTMLFormElement) {
    const data = new FormData(form)
    return lines.map(id => ({
      kind: data.get('kind' + id), description: data.get('item' + id),
      quantity: data.get('quantity' + id), price: data.get('price' + id),
    }))
  }
  function calculate(items: ReturnType<typeof values>) {
    return (Math.round(inspection * 100) + items.reduce((sum, row) =>
      sum + Number(row.quantity) * Math.round(Number(row.price) * 100), 0)) / 100
  }
  return <form className="stack" onChange={e => update(calculate(values(e.currentTarget)))}
    onSubmit={e => {
      e.preventDefault()
      const form = e.currentTarget
      act('estimate', { note: new FormData(form).get('diagnosis'), items: values(form) })
    }}>
    <label className="field">Diagnosis<textarea name="diagnosis" required maxLength={1500} /></label>
    <p>Inspection included · {money(inspection)}</p>
    {lines.map((id, i) => <fieldset key={id} className="stack tight">
      <legend>Item {i + 1}</legend>
      <label className="field">Type
        <select name={'kind' + id} defaultValue={i ? 'spare_part' : 'labour'}>
          <option value="labour">Labour</option><option value="spare_part">Spare part</option>
        </select>
      </label>
      <label className="field">Description<input name={'item' + id} required maxLength={200} /></label>
      <div className="options">
        <label className="field">Quantity<input type="number" required min="1" max="9999" defaultValue="1" name={'quantity' + id} /></label>
        <label className="field">Unit price (₹)<input type="number" required min="0" step="0.01" max="99999999.99" name={'price' + id} /></label>
      </div>
    </fieldset>)}
    <div className="row wrap">
      {lines.length < 30 && <button type="button" className="text" onClick={() => change([...lines, lines.length])}>Add item</button>}
      {lines.length > 1 && <button className="text" type="button" onClick={e => {
        update(calculate(values(e.currentTarget.form!).slice(0, -1)))
        change(lines.slice(0, -1))
      }}>Remove last item</button>}
    </div>
    <button className="primary">Send estimate · {money(total)}</button>
  </form>
}

function Note({ label, submit, action }: { label: string; submit: string; action: (note: string) => void }) {
  return <form className="stack" onSubmit={event => {
    event.preventDefault()
    action(String(new FormData(event.currentTarget).get('note')))
  }}>
    <label className="field">{label}<textarea name="note" required minLength={3} maxLength={1500} /></label>
    <button className="secondary">{submit}</button>
  </form>
}

function Cash({ total, customer, act }: { total: number; customer: boolean; act: Action }) {
  const [amount, setAmount] = useState('')
  const mismatch = !!amount && Number(amount) !== total
  return <form className="stack" onSubmit={event => {
    event.preventDefault()
    if (!mismatch) act(customer ? 'confirm' : 'collect', { amount })
  }}>
    <p className="notice">Cash only · {money(total)} including inspection. Pay the technician directly.</p>
    <label className="field">{customer ? 'Cash paid (₹)' : 'Cash collected (₹)'}
      <input type="number" inputMode="decimal" step="0.01" min="0.01" required value={amount}
        onChange={event => setAmount(event.target.value)} />
    </label>
    {mismatch && <p role="alert" className="warn">The amount differs from the approved total. Check it or raise a dispute below.</p>}
    <button disabled={mismatch} className="primary">{customer ? 'Confirm payment and service completion' : 'Confirm cash collected'}</button>
  </form>
}

export function VisitActions({ visit: v, role, team, act }: {
  visit: Visit; role: UserRole; team: Technician[]; act: Action
}) {
  const admin = role === 'admin'
  const tech = role === 'technician'
  const customer = role === 'customer'
  const active = disputed(v)
  const available = team.filter(t => t.online && t.status === 'approved')
  const quote = v.estimate
  const waiting = ['pending', 'finding_technician'].includes(v.status)
  const offer = v.status === 'technician_assigned' && !v.accepted
  const button = (op: string, text: string, style = 'primary') =>
    <button className={style} onClick={() => act(op)}>{text}</button>
  return <div className="stack visit-detail">
    <p>{v.problem}</p>
    <p>{v.date} · {v.slot === INSTANT ? <strong className="instant-label">{INSTANT}</strong> : v.slot + ' IST'} · {v.contact.address || v.contact.city}</p>
    <p>Customer · {v.contact.customer} {v.contact.phone}</p>
    {customer && offer && <small>Contact details will appear when the technician accepts.</small>}
    {!customer && v.contact.technician && <p>Technician · {v.contact.technician}</p>}
    {quote && <section className="surface stack pad">
      <h3>Estimate · {quote.status}</h3>
      <p>{quote.diagnosis}</p>
      {quote.items.map((line, i) => <div key={i} className="line wrap">
        <span>{line.description} · {line.quantity} × {money(line.price)}</span>
        <strong>{money(line.price * line.quantity)}</strong>
      </div>)}
      <strong>Total including inspection · {money(quote.total)}</strong>
    </section>}
    {!active && <>
      {admin && waiting && (available.length ? <form className="stack" onSubmit={e => {
        e.preventDefault()
        act('assign', { technician: new FormData(e.currentTarget).get('person') })
      }}>
        <label className="field">Available technician<select required name="person" defaultValue="">
          <option disabled value="">Choose a technician</option>
          {available.map(t => <option key={t.id} value={t.id}>{t.name} · {t.phone || t.email}</option>)}
        </select></label>
        <button className="primary">Assign job</button>
      </form> : <p>No approved technicians online.</p>)}
      {admin && offer && button('recall', 'Withdraw assignment', 'secondary')}
      {customer && (waiting || offer) && button('cancel', 'Cancel request', 'danger')}
      {tech && offer && <>
        {team[0]?.online ? button('accept', 'Accept job') : <p>Go online to accept this job.</p>}
        {button('decline', 'Decline job', 'secondary')}
      </>}
      {tech && v.accepted && v.status === 'technician_assigned' && button('depart', 'Start trip')}
      {tech && v.status === 'technician_on_way' && button('arrive', 'Mark arrival')}
      {tech && v.status === 'technician_arrived' && button('inspect', 'Begin inspection')}
      {tech && v.status === 'inspection_started' && <EstimateForm inspection={v.inspection} act={act} />}
      {customer && v.status === 'estimate_submitted' && <>
        {button('approve', 'Approve estimate')}
        {button('revise', 'Request revision', 'secondary')}
        {button('reject', 'Reject estimate and cancel', 'danger')}
      </>}
      {tech && v.status === 'estimate_approved' && button('start', 'Start repair')}
      {tech && v.status === 'repair_in_progress' && !v.finished && button('finish', 'Finish repair')}
      {quote && v.finished && !v.confirmed && <>
        {(tech && !v.collected) || (customer && v.collected)
          ? <Cash total={quote.total} customer={customer} act={act} />
          : <p>{v.collected ? 'Waiting for the customer to confirm cash and service.' :
            'Repair finished. Pay the technician directly in cash.'}</p>}
      </>}
      {v.receipt && <button className="primary" onClick={() => receipt(v)}>Download receipt</button>}
    </>}
    {v.cases.map((item, i) => <section className="surface pad stack" key={i}>
      <h3>Dispute · {item.status.replace('_',' ')}</h3>
      <p>{item.text}</p>
      {item.resolution && <p>Resolution · {item.resolution}</p>}
      {admin && item.status === 'open' && button('investigate', 'Start review')}
      {admin && !item.resolution && <Note label="Resolution" submit="Resolve dispute" action={note => act('resolve', { note })} />}
    </section>)}
    {!active && (customer || (tech && v.accepted)) && <details>
      <summary>Report a problem</summary>
      <Note label="What happened?" submit="Open dispute" action={note => act('dispute', { note })} />
    </details>}
    <details><summary>Visit history</summary>
      {v.events?.map((event, i) => <div key={i} className="line wrap">
        <span>{event.text || 'Visit requested'}</span><small>{stamp(event.at)}</small>
      </div>)}
    </details>
  </div>
}
