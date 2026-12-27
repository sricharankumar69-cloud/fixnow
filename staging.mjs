import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { parseEnv } from 'node:util'

// Compose one transaction from the reviewed baseline. This only returns SQL.
// Never use it to upgrade an existing project or to create production tables.
export async function stagingSetup() {
  const parts = []
  for (const file of ['schema.sql', 'phase5b.sql', 'staging-catalog.sql']) {
    const sql = await readFile(new URL('./src/lib/' + file, import.meta.url), 'utf8')
    if (!/^BEGIN;\s*$/m.test(sql) || !/COMMIT;\s*$/.test(sql)) {
      throw new Error('Unexpected SQL transaction boundaries in ' + file)
    }
    parts.push(sql.replace(/^BEGIN;\s*$/m, '').replace(/COMMIT;\s*$/, ''))
  }
  return `BEGIN;
SET LOCAL search_path = public, extensions;
DO $$ BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname='public')
    OR EXISTS (SELECT FROM auth.users)
    OR EXISTS (SELECT FROM pg_trigger WHERE tgrelid='auth.users'::regclass
      AND tgname IN ('on_auth_user_created','save_technician_application'))
  THEN RAISE EXCEPTION 'FixNow staging requires an empty project'; END IF;
END $$;
${parts.join('\n')}
COMMIT;\n`
}

// This mode never inherits a URL or key from the ordinary developer environment.
// Refuse to launch until the target responds with the staging-only marker.
export async function stagingEnvironment(root, request = fetch) {
  const read = async name => {
    try {
      return parseEnv(await readFile(join(root, name), 'utf8'))
    } catch (error) {
      if (error.code === 'ENOENT') return {}
      throw new Error('Could not read FixNow environment settings.')
    }
  }
  const settings = await read('.env.staging.local')
  const ref = settings.FIXNOW_STAGING_REF
  const key = settings.FIXNOW_STAGING_PUBLISHABLE_KEY
  if (!/^[a-z0-9]{20}$/.test(ref ?? '') || !/^sb_publishable_[\w-]+$/.test(key ?? '')) {
    throw new Error('Set the isolated project reference and publishable key in .env.staging.local.')
  }
  const origin = 'https://' + ref + '.supabase.co'
  for (const source of [process.env, ...await Promise.all(
    ['.env', '.env.local', '.env.production', '.env.production.local'].map(read)
  )]) {
    if (source.VITE_SUPABASE_URL?.toLowerCase().includes(ref) || source.VITE_SUPABASE_ANON_KEY === key) {
      throw new Error('Staging must be separate from the existing FixNow project.')
    }
  }
  try {
    const response = await request(origin + '/rest/v1/rpc/fixnow_staging_ready', {
      method: 'GET', headers: { apikey: key }, redirect: 'error', signal: AbortSignal.timeout(10000),
    })
    if (!response.ok || await response.json() !== 'fixnow-staging-v1') throw new Error()
  } catch {
    throw new Error('Staging check failed. Verify the project, public key and staging setup before starting.')
  }
  return { VITE_DEMO_MODE: 'false', VITE_SUPABASE_URL: origin, VITE_SUPABASE_ANON_KEY: key }
}
