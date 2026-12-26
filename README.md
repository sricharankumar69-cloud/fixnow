# FixNow

FixNow supports manual technician assignment and cash payment after a repair.
The approved estimate includes the inspection fee once. The technician records
cash collected and the customer confirms the amount and service before a
receipt becomes available.

## Local demo

Use Node 26 and the repository lockfile. Run `npm ci` only for a clean checkout.
In a fresh PowerShell terminal at the project root, run

```powershell
$env:VITE_DEMO_MODE='true'
npm.cmd run dev -- --host localhost --port 5173 --strictPort
```

Open [FixNow](http://localhost:5173/). Demo identities and bookings are local samples.
Use synthetic data. Keep real accounts, contacts and payment details out of demo tests.

## Quality checks

- `npm run check` runs Oxlint, TypeScript and the database regression suite. Each run
  creates an in-memory PostgreSQL database with synthetic authentication roles.
- `npm run test:browser` builds the client in memory with public dummy configuration
  and checks three isolated sessions. It reuses Playwright. Set `FIXNOW_PLAYWRIGHT`
  to an existing Playwright package directory if it is installed outside this project.
  Set `FIXNOW_BROWSER=msedge` to use an existing Edge installation, or use Playwright Chromium.
  The test intercepts browser requests and uses no hosted backend.
- `npm run build` requires an approved Supabase HTTPS origin, public browser key and
  demo mode off. See [.env.example](.env.example). Never put private keys in browser settings.

## Account mode

Account routes use the database-backed operations board. The separate demo routes
show sample role dashboards and are excluded from the release build. An administrator
reviews the technician's identity and trade credentials offline, sets the public
specialization and assigns jobs. Contact is available only during an accepted visit.

The SQL files are a baseline for **new, isolated databases**. The test fixture loads
[src/lib/schema.sql](src/lib/schema.sql) followed by [src/lib/phase5b.sql](src/lib/phase5b.sql).
An existing project needs a reviewed migration, verified role permissions, a service
catalogue and an authorized administrator. Never run the test fixtures against a hosted project.
