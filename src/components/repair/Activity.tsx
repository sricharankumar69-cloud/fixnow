import type { BookingStatus } from '@/types/database'
import { Product } from './Art'
import type { Device } from './model'
import {
  Search,
  Wrench,
  CircleCheck,
  ClipboardCheck,
  MapPin,
  CreditCard,
  CalendarX2,
  TriangleAlert,
  Inbox,
  Bell,
  FileCheck,
  Layers,
  ArrowUpFromLine,
} from 'lucide-react'
export const operations = [
  ['Finding a technician', Search, 'scan', 'Looking for availability nearby.'],
  ['Technician assigned', ClipboardCheck, 'stamp', 'Assignment received. The visit has not started.'],
  ['Booking confirmed', CircleCheck, 'stamp', 'Visit saved. No repair has been made.'],
  ['Technician arrived', MapPin, 'drop', 'Arrival recorded for this sample visit.'],
  ['Processing payment', CreditCard, 'slide', 'Waiting for payment confirmation.'],
  ['Repair in progress', Wrench, 'work', 'The approved work is underway.'],
  ['Booking cancelled', CalendarX2, 'fold', 'This visit has been cancelled.'],
  ['Error', TriangleAlert, 'error', 'Could not load times. Your selection is still here.'],
  ['Empty', Inbox, 'empty-icon', 'No visits scheduled.'],
  ['Success', FileCheck, 'stamp', 'Your changes were saved.'],
  ['Submitting form', ArrowUpFromLine, 'sending', 'Sending visit details.'],
  ['Notification', Bell, 'ring', 'You have a new estimate to review.'],
  ['Skeleton loading', Layers, 'skeleton', 'Loading available visits.'],
] as const

type Operation = (typeof operations)[number][0]
const byStatus: Record<BookingStatus, Operation> = {
  pending: 'Submitting form',
  finding_technician: 'Finding a technician',
  technician_assigned: 'Technician assigned',
  technician_on_way: 'Technician assigned',
  technician_arrived: 'Technician arrived',
  inspection_started: 'Technician arrived',
  estimate_submitted: 'Notification',
  estimate_approved: 'Success',
  repair_in_progress: 'Repair in progress',
  completed: 'Success',
  cancelled: 'Booking cancelled',
}

export function Activity({
  device,
  issue,
  operation,
}: {
  device: Device
  issue?: string
  operation: Operation | BookingStatus
}) {
  const name = operation in byStatus ? byStatus[operation as BookingStatus] : operation
  const [, Icon, kind] = operations.find(([title]) => title === name)!
  return (
    <div className="render" aria-hidden="true">
      <Product device={device} issue={issue} />
      <div key={name} className={'symbol ' + kind}>
        <Icon />
      </div>
    </div>
  )
}
