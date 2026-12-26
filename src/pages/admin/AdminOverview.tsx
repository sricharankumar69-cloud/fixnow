import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, ClipboardCheck, IndianRupee, MapPinned, Search, Settings2, Download, ShieldCheck } from 'lucide-react'
import { useDataStore } from '@/stores/dataStore'
import { catalog, day, label, dateKey } from '@/components/repair/model'
import { useJobs } from '@/components/repair/jobs'
import { Badge, Blank, Dialog, Select } from '@/components/repair/ui'

function Chart() {
  const [period, toggle] = useState('7 days')
  const payments = useDataStore(state => state.payments)
  const days = period === '7 days' ? 7 : 14
  const points = Array.from({ length: days }, (_, index) => {
    const key = dateKey(index - days + 1)
    return payments.reduce((sum, payment) => {
      const date = new Date(payment.created_at)
      const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
      return local === key && payment.payment_status === 'completed' ? sum + payment.amount : sum
    }, 0)
  })
  const sum = points.reduce((p, c) => p + c, 0)
  return (
    <section className="surface pad stack">
      <div className="row between wrap">
        <div>
          <p>Service payments</p>
          <h2>₹{sum.toLocaleString('en-IN')}</h2>
        </div>
        <div className="seg">
          {['7 days', '14 days'].map((t) => (
            <button key={t} aria-pressed={period === t} onClick={() => toggle(t)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div
        className="chart"
        role="img"
        aria-label={'Daily revenue in rupees, oldest first. ' + points.join(', ')}
      >
        {points.map((v, i) => (
          <div
            key={i}
            style={{ height: 100 * v / Math.max(1, ...points) + '%' }}
            title={day(i - points.length + 1) + ' · ₹' + v}
          ></div>
        ))}
      </div>
      <div className="row between">
        <small>{day(1 - points.length)}</small>
        <small>{day(0)}</small>
      </div>
    </section>
  )
}
export default function AdminOverview() {
  const all = useJobs()
  const navigate = useNavigate()
  const [filter, pick] = useState('All statuses'),
    [q, search] = useState(''),
    [page, set] = useState(0),
    [selection, inspect] = useState<string>()
  const job = all.find(item => item.id === selection)
  const rows = all.filter(
    (j) =>
      (filter === 'All statuses' || label(j.status) === filter) &&
      [catalog[j.device].name, catalog[j.device].keywords, j.place, j.reference, j.issue]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  const size = 4
  function download() {
    const csv = [
      'Reference,Appliance,Status,Inspection fee,Approved repair,Payment received',
      ...rows.map((j) =>
        [j.reference, catalog[j.device].name, label(j.status), j.inspection,
          j.estimate?.status === 'approved' ? j.estimate.total_amount : '', j.payment?.amount ?? ''].join(
          ',',
        ),
      ),
    ].join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'FixNow-bookings.csv'
    a.click()
    requestAnimationFrame(() => URL.revokeObjectURL(url))
  }
  return (
    <>
      <div className="row between wrap page-heading">
        <div>
          <p className="kicker">Admin · Demo data</p>
          <h1>Operations overview</h1>
        </div>
        <button className="secondary" onClick={() => navigate('/admin/settings')}>
          <Settings2 size={18} />
          Service settings
        </button>
      </div>
      <div className="split admin">
        <Chart />
        <section className="surface pad stack">
          <h2>Operations desk</h2>
          <div className="quick ops">
            <button onClick={() => navigate('/admin/approvals')}>
              <span className="tile">
                <ClipboardCheck />
              </span>
              Verify technicians
            </button>
            <button onClick={() => navigate('/admin/pricing')}>
              <span className="tile mint">
                <MapPinned />
              </span>
              Services & pricing
            </button>
            <button onClick={() => navigate('/admin/payments')}>
              <span className="tile gold">
                <IndianRupee />
              </span>
              Cash payments
            </button>
            <button onClick={() => navigate('/admin/reports')}>
              <span className="tile">
                <ShieldCheck />
              </span>
              Reports
            </button>
          </div>
        </section>
      </div>
      <section className="surface pad section stack">
        <div className="row between wrap">
          <h2>Bookings ({rows.length})</h2>
          <button className="text" disabled={!rows.length} onClick={download}>
            <Download size={18} />
            Export CSV
          </button>
        </div>
        <div className="row wrap filters">
          <label className="search grow">
            <Search />
            <input
              aria-label="Search bookings"
              placeholder="ID, appliance or area"
              value={q}
              onChange={(e) => {
                search(e.target.value)
                set(0)
              }}
            />
          </label>
          <Select
            label="Status"
            value={filter}
            values={['All statuses', ...new Set(all.map((j) => label(j.status)))]}
            change={(s) => {
              pick(s)
              set(0)
            }}
          />
        </div>
        {rows.length ? (
          <>
            <table>
              <thead>
                <tr>
                  {['Reference', 'Service', 'Visit date', 'Status', 'Details'].map((t) => (
                    <th key={t}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(size * page, size * (page + 1)).map((j) => (
                  <tr key={j.id}>
                    <th scope="row">{j.reference}</th>
                    <td>{catalog[j.device].name}</td>
                    <td>{j.when} · {j.slot}</td>
                    <td>
                      <Badge job={j} />
                    </td>
                    <td>
                      <button className="text" onClick={() => inspect(j.id)} aria-label={'Open ' + j.reference}>
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="row between">
              <button className="secondary" disabled={!page} onClick={() => set(page - 1)}>
                Previous
              </button>
              <small aria-live="polite">
                {page + 1} of {Math.ceil(rows.length / size)}
              </small>
              <button
                className="secondary"
                disabled={(page + 1) * size >= rows.length}
                onClick={() => set(page + 1)}
              >
                Next
              </button>
            </div>
          </>
        ) : (
          <Blank>
            No matching bookings.
            <button
              className="text"
              onClick={() => {
                search('')
                pick('All statuses')
              }}
            >
              Clear filters
            </button>
          </Blank>
        )}
      </section>
      {job && (
        <Dialog title={job.reference} close={() => inspect(undefined)}>
          <div className="stack">
            <h3>
              {catalog[job.device].name} · {job.issue}
            </h3>
            <Badge job={job} />
            <p>
              {job.when} · {job.slot}
            </p>
            <p>{job.place}</p>
            <p>Inspection fee · ₹{job.inspection}</p>
            {job.estimate && <p>Repair estimate · ₹{job.estimate.total_amount} · {job.estimate.status}</p>}
            {job.payment && <p className="row ok"><CheckCircle2 />₹{job.payment.amount} paid · Demo</p>}
            <button className="secondary" onClick={() => navigate('/admin/bookings')}>Manage bookings</button>
          </div>
        </Dialog>
      )}
    </>
  )
}
