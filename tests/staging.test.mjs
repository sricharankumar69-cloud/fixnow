import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fixture, asUser } from './fixture.mjs'
import { stagingEnvironment, stagingSetup } from '../staging.mjs'

test('staging setup is atomic, refuses reuse and serves only the test catalogue to guests', async () => {
  const setup = await stagingSetup()
  const db = await fixture(setup)
  try {
    await db.exec('SET ROLE anon')
    const result = await db.query(`SELECT public.fixnow_staging_ready() AS marker,
      (SELECT count(*)::int FROM public.appliance_categories) AS categories,
      (SELECT count(*)::int FROM public.services) AS services,
      has_table_privilege('public.profiles','SELECT') AS profiles,
      has_table_privilege('public.bookings','SELECT') AS bookings`)
    assert.deepEqual(result.rows, [{
      marker: 'fixnow-staging-v1', categories: 8, services: 9, profiles: false, bookings: false,
    }])
    await db.exec('RESET ROLE')
    const id = crypto.randomUUID()
    await db.query('INSERT INTO auth.users VALUES ($1,$2,$3)', [id, 'staging@example.test', { role: 'admin' }])
    const [profile] = await asUser(db, id, 'SELECT role FROM public.profiles')
    assert.equal(profile.role, 'customer')
    const [visit] = await asUser(db, id, `WITH place AS (
      INSERT INTO public.customer_addresses(customer_id,address_line1,city,state,pincode)
      VALUES (auth.uid(),'Test lane','Bengaluru','Karnataka','560001') RETURNING id
    ) SELECT public.request_booking(gen_random_uuid(),s.id,place.id,'AC service',
      (now() AT TIME ZONE 'Asia/Kolkata')::date,'Instant inspection') AS id
      FROM public.services s CROSS JOIN place WHERE s.slug='ac-power-jet'`)
    const [booking] = await asUser(db, id, 'SELECT inspection_fee::int AS fee FROM public.bookings WHERE id=$1', [visit.id])
    assert.equal(booking.fee, 299)
    await assert.rejects(db.exec(setup), /requires an empty project/)
    await db.exec('ROLLBACK')
    assert.equal((await db.query('SELECT count(*)::int AS n FROM public.bookings')).rows[0].n, 1)
  } finally {
    await db.close()
  }
})

test('staging launch rejects missing credentials, shared targets and incorrect backend markers', async t => {
  const root = await mkdtemp(join(tmpdir(), 'fixnow-staging-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const ref = 'abcdefghijklmnopqrst'
  const url = 'https://' + ref + '.supabase.co'
  const settings = join(root, '.env.staging.local')
  const save = key => writeFile(settings, 'FIXNOW_STAGING_REF=' + ref + '\nFIXNOW_STAGING_PUBLISHABLE_KEY=' + key)
  const offline = () => assert.fail('Unexpected network request')
  await assert.rejects(stagingEnvironment(root, offline), /isolated project/)
  await save('invalid')
  await assert.rejects(stagingEnvironment(root, offline), /publishable key/)
  await save('sb_publishable_synthetic')
  await writeFile(join(root, '.env'), 'VITE_SUPABASE_URL=' + url)
  await assert.rejects(stagingEnvironment(root, offline), /separate/)
  await writeFile(join(root, '.env'), 'VITE_DEMO_MODE=true')
  await assert.rejects(stagingEnvironment(root, async () => Response.json('different')), /Staging check failed/)
  const env = await stagingEnvironment(root, async (target, options) => {
    assert.equal(target, url + '/rest/v1/rpc/fixnow_staging_ready')
    assert.equal(options.redirect, 'error')
    assert.equal(options.method, 'GET')
    return Response.json('fixnow-staging-v1')
  })
  assert.equal(env.VITE_SUPABASE_URL, url)
  assert.equal(env.VITE_DEMO_MODE, 'false')
})
