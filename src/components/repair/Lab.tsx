import { useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { Activity, operations } from './Activity'
import { catalog, devices, type Device } from './model'
import { Select, Option, Dialog, Transition } from './ui'
import { Product } from './Art'

const names = operations.map((v) => v[0])
export function MotionLab() {
  const [device, pick] = useState<Device>('ac'),
    [issue, report] = useState('Not cooling')
  const [op, simulate] = useState(0),
    [paused, pause] = useState(false),
    [version, reset] = useState(0)
  const [title, , kind, description] = operations[op]
  const muted = matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <>
      <div className="page-heading">
        <p className="kicker">Motion · Interactive samples</p>
        <h1>Appliance motion</h1>
        <p>Pair a reported symptom with a service update. Nothing is diagnosed here.</p>
      </div>
      <div className="split lab">
        <section className="surface pad stack">
          <Select
            label="Appliance"
            values={devices.map((d) => catalog[d].name)}
            value={catalog[device].name}
            change={(name) => {
              const d = devices.find((d) => catalog[d].name === name)!
              pick(d)
              report(catalog[d].issues[0])
            }}
          />
          <fieldset>
            <legend>Reported problem</legend>
            <div className="stack tight">
              {catalog[device].issues.map((s) => (
                <Option key={s} selected={s === issue} choose={() => report(s)}>
                  {s}
                </Option>
              ))}
            </div>
          </fieldset>
          <Select
            label="Service update"
            values={names}
            value={title}
            change={(s) => simulate(names.indexOf(s as (typeof names)[number]))}
          />
        </section>
        <section className={'stage stack ' + (paused ? 'paused' : '')}>
          <div className="row between">
            <span className="badge">Preview only</span>
            <div className="row">
              <button
                className="secondary"
                onClick={() => {
                  reset(version + 1)
                  pause(false)
                }}
                disabled={muted}
              >
                <RotateCcw size={16} />
                Replay
              </button>
              <button disabled={muted} className="secondary" onClick={() => pause(!paused)}>
                {paused ? <Play size={16} /> : <Pause size={16} />}
                {muted ? 'Reduced motion' : paused ? 'Play' : 'Pause'}
              </button>
            </div>
          </div>
          <div key={[version, device, issue, op].join('-')} className="specimen">
            <Activity device={device} issue={issue} operation={title} />
            <small>
              {catalog[device].name} · {issue}
            </small>
            <div role="status">
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
            {kind === 'skeleton' && <div className="shimmer" aria-hidden="true" />}
            {kind === 'error' && (
              <button className="secondary" onClick={() => simulate(12)}>
                Preview retry
              </button>
            )}
          </div>
          <p className="meta">Each example stays on the selected state until you change it.</p>
        </section>
      </div>
      <section className="section stack">
        <h2>Service states</h2>
        <div className="chips">
          {operations.map(([name, Glyph], i) => (
            <button key={name} aria-pressed={op === i} onClick={() => simulate(i)}>
              <Glyph size={18} />
              {name}
            </button>
          ))}
        </div>
      </section>
    </>
  )
}

const colors = [
  ['Ink', '#102342'],
  ['Action', '#1554DE'],
  ['Sky', '#E2F0FF'],
  ['Surface', '#FFFFFF'],
  ['Success', '#067457'],
  ['Error', '#AD3042'],
]
export function Design() {
  const [name, type] = useState('Home'),
    [status, change] = useState(''),
    [ask, toggle] = useState(false),
    [tab, view] = useState('Overview')
  return (
    <>
      <div className="page-heading">
        <p className="kicker">Design system · Proposal 01</p>
        <h1>FixNow essentials</h1>
        <p>Clear words, one primary action and a recognizable object for each service.</p>
      </div>
      <div className="swatches">
        {colors.map(([name, hex]) => (
          <div className="surface" key={name}>
            <div style={{ background: hex }} />
            <b>{name}</b>
            <small>{hex}</small>
          </div>
        ))}
      </div>
      <div className="duo section">
        <section className="surface pad stack">
          <p className="kicker">Manrope · 800</p>
          <h2 className="example">What needs fixing?</h2>
          <p className="kicker">Inter · 400 to 700</p>
          <p>Choose a time that works for you. We’ll show the inspection fee before you book.</p>
          <div className="line">
            <b>Spacing</b>4 · 8 · 12 · 16 · 24 · 32 · 48 px
          </div>
          <div className="line">
            <b>Corner radius</b>12 · 18 · 26 px
          </div>
          <div className="line">
            <b>Feedback</b>140 ms press · 170 ms page
          </div>
          <div className="line">
            <b>Controls</b>44 px minimum height
          </div>
          <small>Native dialogs, keyboard focus rings, labeled fields and reduced motion.</small>
        </section>
        <section className="surface pad stack">
          <h2>Interaction samples</h2>
          <nav className="seg" aria-label="Example tabs">
            {['Overview', 'Details'].map((t) => (
              <button key={t} onClick={() => view(t)} aria-pressed={t === tab}>
                {t}
              </button>
            ))}
          </nav>
          <Transition key={tab}>
            <div className="row summary">
              <Product device="ac" />
              <div>
                <h3>{tab === 'Overview' ? 'AC inspection' : 'Visit fee · ₹199'}</h3>
                <p>{tab === 'Overview' ? 'Not cooling' : 'Parts and labour quoted separately.'}</p>
              </div>
            </div>
          </Transition>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              if (!name.trim()) change('Enter a label first.')
              else toggle(true)
            }}
          >
            <label className="field">
              Address label
              <input
                value={name}
                onChange={(e) => {
                  type(e.target.value)
                  change('')
                }}
                maxLength={24}
                aria-invalid={status.startsWith('Enter')}
                placeholder="Home"
              />
            </label>
            <div className="row wrap">
              <button className="primary">Save label</button>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  type('')
                  change('')
                }}
              >
                Clear
              </button>
              <button disabled className="secondary">
                Disabled
              </button>
            </div>
            <p role="status" className={status.startsWith('Enter') ? 'warn' : 'ok'}>
              {status}
            </p>
          </form>
        </section>
      </div>
      <section className="section stack">
        <h2>Illustration family</h2>
        <div className="catalog">
          {devices.map((d) => (
            <div key={d} className="service">
              <Product device={d} />
              {catalog[d].name}
            </div>
          ))}
        </div>
      </section>
      {ask && (
        <Dialog title="Save sample label?" close={() => toggle(false)}>
          <div className="stack">
            <p>Use “{name}” for this example?</p>
            <button
              className="primary"
              onClick={() => {
                toggle(false)
                change('Saved “' + name + '” in this example.')
              }}
            >
              Save
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
