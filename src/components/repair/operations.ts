import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { BOOKING_STATUSES } from '@/lib/constants'
import type { BookingStatus } from '@/types/database'

type RecordVersion = { id: string; revision: number }
type ReceiptLine = { description: string; quantity: number; price: number }
type CashReceipt = {
  ref: string; confirmed: string; customer: string; technician: string; service: string
  diagnosis: string; total: number; items: ReceiptLine[]
}
export type Technician = RecordVersion & {
  name: string; email: string; phone: string | null; experience: number; radius: number
  bio: string | null; specialty: string | null; online: boolean; status: 'pending' | 'approved' | 'rejected' | 'suspended'
  note: string | null; reviewed: string | null
}
export type Visit = RecordVersion & {
  receipt: CashReceipt | null
  ref: string; status: BookingStatus; date: string; slot: string; service: string | null
  problem: string; slug: string | null; inspection: number
  accepted: string | null; finished: string | null; collected: string | null; confirmed: string | null
  appliance: string | null
  contact: {
    customer: string; technician: string | null; city: string; address: string | null; phone: string | null
    specialty: string | null; technicianPhone: string | null
  }
  estimate: null | {
    diagnosis: string; total: number; status: 'pending' | 'approved' | 'rejected'
    items: (ReceiptLine & { kind: string })[]
  }
  cases: { status: string; text: string; resolution: string | null }[]
  events: { status: BookingStatus; text: string | null; at: string }[] | null
}
export type Board = { visits: Visit[]; team: Technician[] }
export type Action = (operation: string, details?: Record<string, unknown>) => void
export const money = (amount: number) => '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })
export const stamp = (date: string) => new Date(date).toLocaleString('en-IN', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata',
}) + ' IST'
export const disputed = (v: Visit) => v.cases.some(c => ['open', 'in_progress'].includes(c.status))
export function status(v: Visit) {
  if (disputed(v)) return 'Dispute open'
  if (v.confirmed) return 'Completed'
  if (v.collected) return 'Awaiting customer confirmation'
  if (v.finished) return 'Awaiting cash'
  if (v.status === 'technician_assigned') return v.accepted ? 'Job accepted' : 'Awaiting technician'
  return BOOKING_STATUSES[v.status]?.label ?? v.status
}

export function receipt(visit: Visit) {
  const saved = visit.receipt
  if (!saved || disputed(visit)) return
  const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim()
  const content = [
    'FixNow | Cash service receipt', saved.ref, stamp(saved.confirmed),
    'Customer: ' + oneLine(saved.customer), 'Technician: ' + oneLine(saved.technician),
    oneLine(saved.service), 'Diagnosis: ' + oneLine(saved.diagnosis), '',
    ...saved.items.map(line => oneLine(line.description) + ' · ' + line.quantity + ' × ' + money(line.price)),
    '', 'Cash paid directly to technician: ' + money(saved.total),
    'Service completed and cash confirmed by customer.',
  ].join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/plain;charset=utf-8' }))
  link.download = 'FixNow-' + saved.ref + '.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export function useOperations() {
  const [board, setBoard] = useState<Board>()
  const [stale, setStale] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const writing = useRef(false)
  const sequence = useRef(0)
  const refresh = useCallback(async () => {
    const ticket = ++sequence.current
    try {
      const { data, error } = await supabase.rpc('visit_board')
      if (error || !data || !Array.isArray(data.visits) || !Array.isArray(data.team)) throw Error()
      if (ticket === sequence.current) {
        setBoard(data)
        setStale(false)
      }
    } catch {
      if (ticket === sequence.current) setStale(true)
    }
  }, [])
  useEffect(() => {
    const requests = sequence
    const initial = window.setTimeout(refresh, 0)
    const sync = () => { if (!document.hidden && !writing.current) void refresh() }
    const timer = window.setInterval(sync, 5000)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('focus', sync)
    return () => {
      requests.current++
      window.clearTimeout(initial)
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('focus', sync)
    }
  }, [refresh])

  function actions(row: Visit | Technician): Action {
    return async (operation, details = {}) => {
      if (writing.current || stale) return
      writing.current = true
      setBusy(true)
      setError('')
      const common = { expected: row.revision, operation }
      try {
        const result = 'ref' in row
          ? await supabase.rpc('visit_action', { ...common, visit: row.id, details })
          : await supabase.rpc('team_action', {
            ...common, person: row.id, note: details.note ?? '', verified: details.verified === true,
            review: details.review ?? null,
          })
        if (result.error) {
          const message = result.error.message
          setError(message === 'Outstanding jobs' ? 'Resolve the technician’s active assignments first.' :
            message === 'Cash amount mismatch' ? 'Amount differs from the approved estimate. Check it or raise a dispute.' :
              'Action unavailable. Review the latest status and try again.')
        }
      } catch {
        setError('Could not confirm this change. Check the current status before retrying.')
      } finally {
        await refresh()
        writing.current = false
        setBusy(false)
      }
    }
  }
  return { board, refresh, actions, stale, busy, error, clear: () => setError('') }
}
