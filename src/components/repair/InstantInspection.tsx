import { useState } from 'react'
import { Check, Zap } from 'lucide-react'
import { dateKey, slots } from './model'

export const INSTANT = 'Instant inspection'

// Keep the customer's scheduled choices intact while they try the instant option.
export function useVisitTime() {
  const [scheduledDay, setDay] = useState(() => dateKey(1))
  const [window, setWindow] = useState(slots[0])
  const [instant, setInstant] = useState(false)
  return {
    instant,
    when: instant ? dateKey(0) : scheduledDay,
    slot: instant ? INSTANT : window,
    toggle: () => setInstant(value => !value),
    date: (value: string) => { setInstant(false); setDay(value) },
    time: (value: string) => { setInstant(false); setWindow(value) },
  }
}

export function InstantInspection({ selected, toggle }: { selected: boolean; toggle: () => void }) {
  return (
    <button type="button" className="instant-inspection" aria-pressed={selected}
      aria-label="Other · Instant inspection" onClick={toggle}>
      <Zap size={20} aria-hidden="true" />
      <span>
        <strong>Other · Instant inspection</strong>
        <small>Request the earliest available technician. Arrival time depends on availability.</small>
      </span>
      {selected && <Check size={18} aria-hidden="true" />}
    </button>
  )
}
