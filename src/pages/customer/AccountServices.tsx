import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { VisitForm } from '@/components/repair/VisitForm'
import { ServiceFinder } from '@/components/repair/ServiceFinder'
import { categorySlug, supported } from '@/components/repair/model'
import {
  loadBookingOptions, requestVisit, saveVisitAddress, type BookingOptions,
} from '@/lib/customerBookings'

export default function AccountServices({ customerId, name, refreshBookings }: {
  customerId: string
  name: string
  refreshBookings: () => void
}) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const [options, setOptions] = useState<BookingOptions>()
  const [failed, setFailed] = useState(false)
  const [version, refresh] = useState(0)
  const [received, setReceived] = useState(false)

  useEffect(() => {
    let active = true
    loadBookingOptions(customerId).then(data => {
      if (active) setOptions(data)
    }).catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [customerId, version])

  const retry = <button className="secondary" onClick={() => { setFailed(false); refresh(n => n + 1) }}>Retry services</button>
  if (failed) return <div role="alert">Could not load services or addresses. {retry}</div>
  if (!options) return <p role="status">Loading repair services…</p>

  const available = supported.filter(device => options.categories.some(category =>
    category.slug === categorySlug(device) && options.services.some(item => item.category_id === category.id)))
  if (!available.length) return <div role="status">No repair services available right now. {retry}</div>
  const slug = pathname === '/customer/book' && params.get('category')
  const device = available.find(item => categorySlug(item) === slug)
  function close() {
    navigate('/customer', { replace: true })
  }

  return (
    <>
      {received && <p className="notice" role="status">Visit requested. Check recent bookings for updates.</p>}
      {slug && !device && <p className="notice" role="status">That repair is currently unavailable. Choose another service.</p>}
      <ServiceFinder name={name} available={available} pick={(item, query) => {
        setReceived(false)
        const search = new URLSearchParams({ category: categorySlug(item)! })
        if (query) search.set('q', query)
        navigate('/customer/book?' + search)
      }} />
      {device && <VisitForm key={device} device={device} options={options} close={close}
        searchTerm={params.get('q') ?? ''} initialAddress={options.addresses[0]?.id ?? ''}
        actions={{
          mode: 'account',
          submit: requestVisit,
          saveAddress: async input => {
            const saved = await saveVisitAddress(customerId, input)
            setOptions(current => current && { ...current, addresses: [saved, ...current.addresses] })
            return saved
          },
        }}
        created={() => {
          close()
          setReceived(true)
          refreshBookings()
        }} />}
    </>
  )
}
