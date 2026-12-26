import { useJobs } from '@/components/repair/jobs'
import { money } from '@/components/repair/operations'
import { useCurrentTechnician } from './useCurrentTechnician'

export default function TechnicianEarningsPage() {
  const technician = useCurrentTechnician()
  const jobs = useJobs().filter(job => job.technicianId === technician?.id && job.payment)
  return <section className="fixnow stack">
    <h1>Cash received</h1>
    <p>Customers pay you directly after each repair.</p>
    <div className="surface pad stack">
      <h2>{money(jobs.reduce((sum, job) => sum + (job.payment?.amount ?? 0), 0))}</h2>
      {jobs.map(job => <div className="line wrap" key={job.id}>
        <span>{job.reference}</span><strong>{money(job.payment!.amount)}</strong>
      </div>)}
      {!jobs.length && <p>No cash receipts yet.</p>}
    </div>
  </section>
}
