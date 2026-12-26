import { useRef, useLayoutEffect, type ReactNode } from 'react'
import { X, Check, MapPin, CalendarDays, ChevronDown } from 'lucide-react'
import { MotionConfig, LazyMotion, domAnimation, m, useReducedMotion } from 'motion/react'
import { Product } from './Art'
import { catalog, label } from './model'
import type { Job } from './jobs'

export function Dialog({
  title,
  close,
  children,
  large = false,
  busy = false,
}: {
  title: string
  close: () => void
  children: ReactNode
  large?: boolean
  busy?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  useLayoutEffect(() => {
    const el = ref.current!
    el.scrollTop = 0
    el.querySelector('h2')?.focus({ preventScroll: true })
  }, [title])
  return (
    <dialog
      ref={ref}
      className={large ? 'large' : ''}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) close()
      }}
      onClick={(e) => {
        if (!busy && e.target === ref.current) close()
      }}
    >
      <div className="dialog-inner">
        <div className="row between dialog-head">
          <h2 tabIndex={-1}>{title}</h2>
          <button disabled={busy} aria-label="Close" className="icon" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Transition({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <m.div
          initial={reduced ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.17 }}
        >
          {children}
        </m.div>
      </LazyMotion>
    </MotionConfig>
  )
}
export function Select({
  label,
  value,
  values,
  change,
}: {
  label: string
  value: string
  values: readonly string[]
  change: (s: string) => void
}) {
  return (
    <label className="field">
      {label}
      <span className="select">
        <select value={value} onChange={(e) => change(e.target.value)}>
          {values.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <ChevronDown size={17} />
      </span>
    </label>
  )
}
export function Option({
  selected,
  children,
  choose,
}: {
  selected: boolean
  children: ReactNode
  choose: () => void
}) {
  return (
    <button type="button" className="option" aria-pressed={selected} onClick={choose}>
      {children}
      {selected && <Check size={17} />}
    </button>
  )
}
export function Badge({ job }: { job: Job }) {
  return (
    <span
      className={
        'badge ' +
        (job.status === 'completed' || job.status === 'technician_on_way'
          ? 'green'
          : job.status === 'cancelled'
            ? 'red'
            : '')
      }
    >
      {label(job.status)}
    </span>
  )
}
export function BookingRow({ job, action, text }: { job: Job; action?: () => void; text?: string }) {
  return (
    <article className="job">
      <div className="job-art">
        <Product device={job.device} />
      </div>
      <div className="stack tight">
        <div className="row wrap">
          <h3>{catalog[job.device].name} repair</h3>
          <small>{job.reference}</small>
          <Badge job={job} />
        </div>
        <span className="row meta">
          <CalendarDays />
          {job.when} · {job.slot}
        </span>
        <span className="row meta">
          <MapPin />
          {job.place}
        </span>
      </div>
      {action && (
        <button className="secondary" onClick={action}>
          {text || 'View details'}
        </button>
      )}
    </article>
  )
}
export function Blank({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <Product device="tools" />
      <div>{children}</div>
    </div>
  )
}
