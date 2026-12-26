import { useDataStore } from '@/stores/dataStore'
import type { Booking, CustomerAddress, Payment, Review } from '@/types/database'
import { catalog, categorySlug, dateKey, supported } from './model'

export const addressLabel = (address: Pick<CustomerAddress, 'label' | 'address_line1' | 'address_line2' | 'city'>) =>
  `${address.label} · ${[address.address_line1, address.address_line2, address.city].filter(Boolean).join(', ')}`

function jobFromBooking(booking: Booking, slug?: string, payment?: Payment, review?: Review) {
  const device = supported.find(key => categorySlug(key) === slug) ?? 'tools'
  const [symptom, ...details] = booking.problem_description.split('\n')
  const known = catalog[device].issues.includes(symptom) || symptom === 'Something else'
  const when = booking.preferred_date === dateKey(0) ? 'Today' :
    new Date(booking.preferred_date + 'T12:00:00').toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', weekday: 'short',
    })
  return {
    id: booking.id,
    reference: booking.booking_ref,
    device,
    issue: known ? symptom : booking.service?.name ?? symptom,
    note: [known ? details.join('\n') : booking.problem_description, booking.notes].filter(Boolean).join(' · '),
    when,
    slot: booking.preferred_time_slot,
    place: booking.address ? addressLabel(booking.address) : 'Address unavailable',
    status: booking.status,
    inspection: booking.inspection_fee,
    technician: booking.technician,
    technicianId: booking.technician_id,
    estimate: booking.estimate,
    payment,
    review,
  }
}

export type Job = ReturnType<typeof jobFromBooking>

// Project the existing records for display. All actions use the original booking ID.
export function useJobs() {
  const { bookings, categories, services, payments, reviews } = useDataStore()
  return bookings.map(booking => {
    const service = booking.service ?? services.find(item => item.id === booking.service_id)
    const category = categories.find(item => item.id === service?.category_id)
    const payment = payments.find(item => item.booking_id === booking.id &&
      item.payment_type === 'repair' && item.payment_status === 'completed')
    return jobFromBooking(booking, category?.slug, payment, reviews.find(item => item.booking_id === booking.id))
  })
}
