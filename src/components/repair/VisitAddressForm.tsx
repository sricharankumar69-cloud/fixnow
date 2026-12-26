import { useState } from 'react'
import type { NewAddress } from '@/lib/customerBookings'

export function VisitAddressForm({ save, cancel }: {
  save: (address: NewAddress) => Promise<void>
  cancel?: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  return (
    <form className="surface stack pad" onSubmit={async event => {
      event.preventDefault()
      if (busy) return
      const data = new FormData(event.currentTarget)
      const value = (field: keyof NewAddress) => String(data.get(field) ?? '').trim()
      const address = {
        label: value('label'), address_line1: value('address_line1'),
        city: value('city'), state: value('state'), pincode: value('pincode'),
      }
      if (Object.values(address).some(text => !text)) {
        setError('Please complete each field.')
        return
      }
      setBusy(true)
      setError('')
      try {
        await save(address)
      } catch {
        setError('We could not confirm this address. Check your connection and try again.')
        setBusy(false)
      }
    }}>
      <label className="field">Address label<input name="label" defaultValue="Home" maxLength={50} required /></label>
      <label className="field">Street address<input name="address_line1" autoComplete="street-address" maxLength={300} required /></label>
      <label className="field">City<input name="city" autoComplete="address-level2" maxLength={100} required /></label>
      <label className="field">State<input name="state" autoComplete="address-level1" maxLength={100} required /></label>
      <label className="field">PIN code
        <input name="pincode" inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{6}" required />
      </label>
      {error && <p className="warn" role="alert">{error}</p>}
      <div className="row wrap">
        {cancel && <button type="button" disabled={busy} className="secondary" onClick={cancel}>Cancel</button>}
        <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save address'}</button>
      </div>
    </form>
  )
}
