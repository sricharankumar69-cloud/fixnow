// Run with an existing Playwright installation. No service credentials or network.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { build } from 'vite'
import { asUser, fixture } from './fixture.mjs'
import { stagingSetup } from '../staging.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.FIXNOW_PLAYWRIGHT || 'playwright')
const origin = 'http://localhost:5173'
const backend = 'https://qa.invalid'
Object.assign(process.env, {
  VITE_DEMO_MODE: 'false',
  VITE_SUPABASE_URL: backend,
  VITE_SUPABASE_ANON_KEY: 'sb_publishable_synthetic_test',
})
const { output } = await build({ logLevel: 'error', build: { write: false } })
const files = new Map(output.map(asset => [asset.fileName, asset.code ?? asset.source]))
const db = await fixture(await stagingSetup())
const browser = await chromium.launch({ channel: process.env.FIXNOW_BROWSER || undefined })
const errors = []

// Synthetic Auth supplies identity only. Reads use the application's database roles.
async function checkRole(role, width) {
  const context = await browser.newContext({ viewport: { width, height: 820 }, serviceWorkers: 'block' })
  const user = { id: crypto.randomUUID(), email: role + '@example.test', role: 'authenticated', user_metadata: {} }
  await db.query('INSERT INTO auth.users VALUES ($1,$2,$3)', [user.id, user.email, { role, full_name: 'Test ' + role }])
  if (role === 'admin') await db.query("UPDATE public.profiles SET role='admin' WHERE id=$1", [user.id])
  const token = crypto.randomUUID()
  const password = crypto.randomUUID()
  const query = statement => asUser(db, user.id, statement)
  let failBoard = true
  let failLogout = role === 'customer'
  await context.route('**/*', async route => {
    const req = route.request()
    const url = new URL(req.url())
    const end = url.pathname.split('/').pop()
    if (url.origin === origin) {
      const file = url.pathname.slice(1)
      if (['favicon.svg', 'fonts/inter.woff2', 'fonts/manrope.woff2'].includes(file)) {
        return route.fulfill({ body: await readFile('public/' + file), contentType: file.endsWith('.svg') ? 'image/svg+xml' : 'font/woff2' })
      }
      if (file.startsWith('assets/')) {
        assert.ok(files.has(file))
        return route.fulfill({ body: files.get(file), contentType: file.endsWith('.css') ? 'text/css' : 'application/javascript' })
      }
      return route.fulfill({ body: files.get('index.html'), contentType: 'text/html' })
    }
    if (url.origin !== backend) {
      errors.push('Unexpected network request')
      return route.abort()
    }
    const reply = (json, status = 200) => route.fulfill({ json, status, headers: { 'Access-Control-Allow-Origin': origin } })
    if (req.method() === 'OPTIONS') return reply({})
    if (end === 'token') {
      const body = req.postDataJSON()
      if (body.password !== password || body.email !== user.email) return reply({ message: 'Wrong credentials' }, 400)
      return reply({ user, access_token: token, token_type: 'bearer', refresh_token: crypto.randomUUID(), expires_in: 3600 })
    }
    if (req.headers().authorization !== 'Bearer ' + token) return reply({}, 401)
    switch (end) {
      case 'user': return reply(user)
      case 'profiles': return reply((await query('SELECT * FROM public.profiles'))[0])
      case 'appliance_categories': return reply(await query('SELECT id,slug,is_active FROM public.appliance_categories WHERE is_active ORDER BY display_order'))
      case 'services': return reply(await query('SELECT id,category_id,name,slug,base_inspection_fee,is_active FROM public.services WHERE is_active ORDER BY display_order'))
      case 'customer_addresses': return reply(await query('SELECT id,label,address_line1,address_line2,city,state,pincode FROM public.customer_addresses'))
      case 'visit_board':
        if (failBoard) {
          failBoard = false
          return reply({ message: 'Synthetic interrupted read' }, 400)
        }
        return reply((await query('SELECT public.visit_board() AS board'))[0].board)
      case 'logout':
        if (failLogout) {
          failLogout = false
          return reply({ message: 'Synthetic failed sign out' }, 400)
        }
        return reply({})
      default:
        errors.push('Unexpected API operation')
        return route.abort()
    }
  })
  const page = await context.newPage()
  page.setDefaultTimeout(12000)
  page.on('pageerror', error => errors.push(error.name))
  const click = name => page.getByRole('button', { name, exact: true }).click()
  await page.goto(origin + '/')
  await page.locator('#services').waitFor()
  assert.equal(await page.locator('h1').count(), 1)
  assert.ok(await page.locator('meta[name=description]').getAttribute('content'))
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  await page.goto(origin + '/' + role)
  await page.waitForURL('**/auth/login')
  assert.equal(await page.getByText('Demo access').count(), 0)
  const email = page.locator('input[type=email]')
  await email.fill(user.email)
  await page.locator('input[type=password]').fill('incorrect')
  await page.locator('button[type=submit]').click()
  await page.getByText(/Sign-in failed/).waitFor()
  await page.locator('input[type=password]').fill(password)
  await page.locator('button[type=submit]').click()
  await page.getByText(/Updates unavailable/).waitFor()
  await click('Refresh bookings')
  await page.getByText('No matching bookings.').waitFor()
  if (role === 'customer') {
    await click('Air conditioner')
    await page.getByRole('dialog').waitFor()
    assert.match(await page.getByRole('dialog').textContent(), /AC Deep Power Jet Service · ₹299/)
    await page.keyboard.press('Escape')
  }
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex,nofollow')
  await page.goto(origin + (role === 'admin' ? '/customer' : '/admin'))
  await page.waitForURL(origin + '/' + role)
  await click('Sign Out')
  if (role === 'customer') await page.getByText(/Server sign-out could not be confirmed/).waitFor()
  await page.waitForURL('**/auth/login')
  await page.goto(origin + '/' + role)
  await page.waitForURL('**/auth/login')
  await context.close()
  console.log('PASS', role, width, 'metadata, sign-in, retry, role redirect, sign-out and reload')
}

try {
  await Promise.all([checkRole('customer', 390), checkRole('technician', 768), checkRole('admin', 1440)])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await db.close()
}
