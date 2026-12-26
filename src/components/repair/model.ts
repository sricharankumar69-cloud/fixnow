import type { BookingStatus } from '@/types/database'
import { SERVICES_DATA, TIME_SLOTS } from '@/lib/constants'

type DeviceInfo = {
  name: string
  slug?: string
  issues: string[]
  keywords: string
}
function service(index: number, name: string, issues: string[], keywords = ''): DeviceInfo {
  return { name, issues, keywords, slug: SERVICES_DATA[index].slug }
}
function idea(name: string, issues: string[], keywords = ''): DeviceInfo {
  return { name, issues, keywords }
}
export const catalog = {
  ac: service(
    0,
    'Air conditioner',
    ['Not cooling', 'Leaking water', 'Needs cleaning'],
    'AC split gas refill aircon',
  ),
  washer: service(
    2,
    'Washing machine',
    ['Drum not spinning', 'Leaking water', 'Shakes or makes noise'],
    'washer clothes laundry',
  ),
  fridge: service(1, 'Refrigerator', ['Not cooling', 'Leaking water', 'Ice buildup'], 'fridge freezer'),
  tv: service(3, 'Television', ['Distorted picture', 'No sound', 'No power'], 'TV display screen LED'),
  microwave: service(4, 'Microwave', ['Not heating', 'Plate not turning', 'No power'], 'oven'),
  purifier: service(
    6,
    'Water purifier',
    ['Irregular flow', 'Leaking water', 'Change filter'],
    'RO UV filter',
  ),
  fan: idea('Ceiling fan', ['Blades not moving', 'Turns slowly', 'Makes noise'], 'electric'),
  heater: service(5, 'Water heater', ['No hot water', 'Leaking water', 'No power'], 'geyser'),
  laptop: idea(
    'Laptop',
    ['Overheating', 'Not charging', 'Distorted picture'],
    'computer notebook',
  ),
  phone: idea('Smartphone', ['Not charging', 'Cracked screen', 'Overheating'], 'mobile phone'),
  desktop: idea(
    'Desktop PC',
    ['No power', 'Overheating', 'Distorted picture'],
    'computer monitor',
  ),
  electric: service(
    7,
    'Electrical repairs',
    ['Breaker trips', 'No power', 'Loose switch'],
    'socket wiring MCB',
  ),
  tools: idea('Tools & parts', ['Part replacement', 'Loose fitting'], 'repair tools spare parts'),
} satisfies Record<string, DeviceInfo>
export type Device = keyof typeof catalog
export const devices = Object.keys(catalog) as Device[]

export function categorySlug(device: Device) {
  return catalog[device].slug
}
export const supported = devices.filter(device => categorySlug(device))
export const slots = TIME_SLOTS
export const steps = [
  ['pending', 'Request received'],
  ['finding_technician', 'Finding a technician'],
  ['technician_assigned', 'Technician assigned'],
  ['technician_on_way', 'On the way'],
  ['technician_arrived', 'Technician arrived'],
  ['inspection_started', 'Inspecting appliance'],
  ['estimate_submitted', 'Review estimate'],
  ['estimate_approved', 'Estimate approved'],
  ['repair_in_progress', 'Repair in progress'],
  ['completed', 'Completed'],
] as const satisfies readonly (readonly [BookingStatus, string])[]
export const stage = (s: BookingStatus) => steps.findIndex(([id]) => s === id)
export const label = (s: BookingStatus) => steps[stage(s)]?.[1] ?? 'Cancelled'
export function day(offset: number) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', weekday: 'short' })
}

export function dateKey(offset: number) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return [date.getFullYear(), month, String(date.getDate()).padStart(2, '0')].join('-')
}
