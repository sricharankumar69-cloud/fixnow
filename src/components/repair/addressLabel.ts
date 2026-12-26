import type { CustomerAddress } from '@/types/database'

export const addressLabel = (address: Pick<CustomerAddress, 'label' | 'address_line1' | 'address_line2' | 'city'>) =>
  `${address.label} · ${[address.address_line1, address.address_line2, address.city].filter(Boolean).join(', ')}`
