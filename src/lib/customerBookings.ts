import { supabase } from './supabase'
import type { ApplianceCategory, CustomerAddress, Service } from '@/types/database'

export type VisitAddress = Pick<CustomerAddress, 'id' | 'label' | 'address_line1' | 'address_line2' | 'city' | 'state' | 'pincode'>
export type NewAddress = Omit<VisitAddress, 'id' | 'address_line2'>
export type BookingOptions = {
  categories: Pick<ApplianceCategory, 'id' | 'slug' | 'is_active'>[]
  services: Pick<Service, 'id' | 'category_id' | 'name' | 'slug' | 'base_inspection_fee' | 'is_active'>[]
  addresses: VisitAddress[]
}
export type VisitRequest = {
  serviceId: string
  addressId: string
  problemDescription: string
  preferredDate: string
  preferredTimeSlot: string
}

const addressFields = 'id,label,address_line1,address_line2,city,state,pincode'

export async function loadBookingOptions(customerId: string): Promise<BookingOptions> {
  const [categories, services, addresses] = await Promise.all([
    supabase.from('appliance_categories').select('id,slug,is_active')
      .eq('is_active', true).order('display_order'),
    supabase.from('services').select('id,category_id,name,slug,base_inspection_fee,is_active')
      .eq('is_active', true).order('display_order'),
    supabase.from('customer_addresses').select(addressFields).eq('customer_id', customerId)
      .order('is_default', { ascending: false }).order('created_at', { ascending: false }),
  ])
  if (categories.error || services.error || addresses.error) throw new Error('Booking options unavailable')
  return { categories: categories.data, services: services.data, addresses: addresses.data }
}

export async function saveVisitAddress(customerId: string, input: NewAddress): Promise<VisitAddress> {
  const { data, error } = await supabase.from('customer_addresses').insert({
    customer_id: customerId,
    label: input.label,
    address_line1: input.address_line1,
    city: input.city,
    state: input.state,
    pincode: input.pincode,
  }).select(addressFields).single()
  if (error || !data) throw new Error('Address unavailable')
  return data
}

// The existing database function sets the customer, inspection fee and status.
export async function requestVisit(requestId: string, request: VisitRequest) {
  const { data, error } = await supabase.rpc('request_booking', {
    request_id: requestId,
    service: request.serviceId,
    address: request.addressId,
    description: request.problemDescription,
    requested_date: request.preferredDate,
    time_slot: request.preferredTimeSlot,
  })
  if (error || data !== requestId) throw new Error('Booking not confirmed')
  return requestId
}
