import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { fixture, sql, asUser } from './fixture.mjs'

let db
before(async () => { db = await fixture() })
after(async () => { await db?.close() })

for (const file of ['security', 'cash_workflow']) {
  test(file, async () => {
    await db.exec(await sql('tests/' + file + '.sql'))
  })
}

test('all public tables have row security, no anonymous booking actions', async () => {
  const result = await db.query(`
    SELECT count(*)::int AS tables, bool_and(rowsecurity) AS protected,
      has_function_privilege('anon','public.visit_action(uuid,integer,text,jsonb)','EXECUTE') AS can_act
    FROM pg_tables WHERE schemaname='public'
  `)
  assert.ok(result.rows[0].tables > 0)
  assert.equal(result.rows[0].protected, true)
  assert.equal(result.rows[0].can_act, false)
})

test('simultaneous retries and conflicting actions commit only once', async () => {
  const customer = crypto.randomUUID()
  const job = crypto.randomUUID()
  await db.query("INSERT INTO auth.users VALUES ($1,'test@example.test','{}')", [customer])
  await db.exec(`
    INSERT INTO public.appliance_categories(name,slug,icon) VALUES ('AC','ac','ac');
    INSERT INTO public.services(category_id,name,slug,base_inspection_fee)
      SELECT id,'AC service','service',199 FROM public.appliance_categories;
  `)
  const service = (await db.query('SELECT id FROM public.services')).rows[0].id
  const address = (await asUser(db, customer, `
    INSERT INTO public.customer_addresses(customer_id,address_line1,city,state,pincode)
    VALUES (auth.uid(),'Street','Test','Test','560001') RETURNING id
  `))[0].id
  const book = (day, problem) => asUser(db, customer, `
    SELECT public.request_booking($1,$2,$3,$4,(now() AT TIME ZONE 'Asia/Kolkata')::date+$5::int,'Instant inspection')
  `, [job, service, address, problem, day])
  await assert.rejects(book(1, 'Test'), { code: '22023' })
  await assert.rejects(book(0, 'x'.repeat(501)), { code: '22023' })
  await Promise.all([book(0, 'Test'), book(0, 'Test')])
  // PGlite queues transactions. This covers stale revisions, not parallel PG lock timing.
  const act = op => asUser(db, customer, 'SELECT public.visit_action($1,0,$2,$3)',
    [job, op, { note: 'Please review this booking' }])
  const results = await Promise.allSettled([act('cancel'), act('dispute')])
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1)
  assert.match(results.find(r => r.status === 'rejected').reason.message, /Refresh visit/)
  const visits = await asUser(db, customer, 'SELECT revision,inspection_fee::int FROM public.bookings')
  assert.deepEqual(visits, [{ revision: 1, inspection_fee: 199 }])
  const events = await asUser(db, customer, 'SELECT id FROM public.booking_status_history')
  assert.equal(events.length, 2)
})
