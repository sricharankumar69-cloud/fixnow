import { Blank } from './ui'
import { useState } from 'react'
import { Search, Grid2X2, X, ShieldCheck, ReceiptText, Sun, CalendarCheck } from 'lucide-react'
import { Product, Scene } from './Art'
import { catalog, supported, type Device } from './model'

export function ServiceCard({ device, choose }: { device: Device; choose?: () => void }) {
  const [run, replay] = useState(0)
  const play = () => replay(n => n + 1)
  return (
    <button
      type="button"
      className="service"
      onPointerEnter={play}
      onFocus={event => { if (event.currentTarget.matches(':focus-visible')) play() }}
      onClick={choose ?? play}
    >
      <Product key={run} device={device} animate={run > 0} />
      <span>{catalog[device].name}</span>
    </button>
  )
}

export function ServiceFinder({ name, pick, available = supported }: {
  available?: Device[]
  name?: string
  pick: (device: Device, query: string) => void
}) {
  const [q, search] = useState(''),
    [all, expand] = useState(false)

  const query = q.trim().toLowerCase()
  const found = available.filter((d) =>
    [catalog[d].name, catalog[d].keywords, ...catalog[d].issues]
      .join(' ')
      .toLowerCase()
      .includes(query),
  )
  return (
    <>
      <section className="hero">
        <div className="welcome">
          <div className="hello">
            <Sun className="sun" size={21} />
            {name ? `Hello, ${name}!` : 'Welcome to FixNow'}
          </div>
          <h1>
            What needs <em>fixing?</em>
          </h1>
          <form
            role="search"
            className="search"
            onSubmit={(e) => {
              e.preventDefault()
              if (found.length === 1) pick(found[0], query)
              else {
                expand(true)
                document.getElementById('categories')?.focus()
              }
            }}
          >
            <Search />
            <input
              aria-label="Search appliances or issues"
              placeholder="Search appliances or issues"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            {q && (
              <button
                type="button"
                className="icon"
                aria-label="Clear search"
                onClick={() => search('')}
              >
                <X />
              </button>
            )}
            <button className="primary">Search</button>
          </form>
          <div className="assurances">
            <span>
              <ShieldCheck />
              Verified technicians
            </span>
            <span>
              <ReceiptText />
              Upfront pricing
            </span>
            <span>
              <CalendarCheck />
              Easy scheduling
            </span>
          </div>
        </div>
        <Scene />
      </section>
      <section id="services" className="section">
        <div className="between row section-title">
          <h2 tabIndex={-1} id="categories" aria-live="polite">
            {query ? found.length + ' results' : 'Repair services'}
          </h2>
          {(query || available.length > 6) && (
            <button
              className="text"
              onClick={() => {
                if (query) {
                  search('')
                  expand(true)
                } else expand(!all)
              }}
              aria-expanded={all}
            >
              <Grid2X2 size={17} />
              {query ? 'All services' : all ? 'Show fewer' : 'View all'}
            </button>
          )}
        </div>
        <div className="catalog">
          {found.slice(0, all || query ? available.length : 6).map((d) => (
            <ServiceCard key={d} device={d} choose={() => pick(d, query)} />
          ))}
        </div>
        {!found.length && (
          <Blank>
            <h3>We couldn’t find that service</h3>
            <p>Try “AC”, “leak” or “not cooling”.</p>
            <button className="text" onClick={() => search('')}>
              Clear search
            </button>
          </Blank>
        )}
      </section>
    </>
  )
}
