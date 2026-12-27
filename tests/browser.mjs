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

// Drive the real Supabase client with disposable, intercepted email callbacks.
async function checkEmailLinks(page, token, deactivate, changes) {
  const callback = type => '#' + new URLSearchParams({
    access_token: token, refresh_token: crypto.randomUUID(), expires_in: '3600', token_type: 'bearer', type,
  })
  const signOut = tab => tab.getByRole('button', { name: 'Sign Out', exact: true })
  const customer = origin + '/customer'
  await page.goto(customer + callback('signup'))
  await signOut(page).waitFor()
  assert.equal(new URL(page.url()).hash, '')
  await page.reload()
  await signOut(page).waitFor()
  const second = await page.context().newPage()
  second.on('pageerror', error => errors.push(error.name))
  await second.goto(customer)
  await signOut(second).waitFor()
  await signOut(page).click()
  await Promise.all([page.waitForURL('**/auth/login'), second.waitForURL('**/auth/login')])
  await second.close()

  const reset = origin + '/auth/reset-password'
  const password = page.locator('input[type=password]')
  await page.goto(reset + '#error=access_denied&error_code=otp_expired&error_description=Link+expired')
  await page.getByRole('link', { name: 'Request a new recovery link' }).waitFor()
  assert.equal(await password.count(), 0)
  assert.equal(changes(), 0)
  // A fragment-only change would reuse the expired page and skip Auth initialization.
  await page.getByRole('link', { name: 'Request a new recovery link' }).click()
  await page.waitForURL('**/auth/forgot-password')
  await page.goto(reset + callback('recovery'))
  await password.waitFor()
  assert.equal(new URL(page.url()).hash, '')
  await password.fill(crypto.randomUUID())
  await page.locator('button[type=submit]').click()
  await page.waitForURL('**/auth/login')
  assert.equal(changes(), 1)
  await page.goto(customer)
  await page.waitForURL('**/auth/login')

  await deactivate()
  await page.goto(customer + callback('signup'))
  await page.waitForURL('**/auth/login')
  console.log('PASS email confirmation, reload, cross-tab logout, expired link, recovery and inactive profile')
}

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
  let passwordChanges = 0
  let awaitingConfirmation = role === 'customer'
  let resendCount = 0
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
    if (end === 'resend') {
      const body = req.postDataJSON()
      assert.equal(body.type, 'signup')
      assert.equal(body.email, user.email)
      assert.ok(!body.password)
      resendCount++
      return reply({})
    }
    if (end === 'token') {
      const body = req.postDataJSON()
      if (body.password !== password || body.email !== user.email) return reply({ message: 'Wrong credentials' }, 400)
      if (awaitingConfirmation) return reply({ error_code: 'email_not_confirmed', message: 'Unconfirmed' }, 400)
      return reply({ user, access_token: token, token_type: 'bearer', refresh_token: crypto.randomUUID(), expires_in: 3600 })
    }
    if (req.headers().authorization !== 'Bearer ' + token) return reply({}, 401)
    switch (end) {
      case 'user':
        if (req.method() === 'PUT' && req.postDataJSON().password) passwordChanges++
        return reply(user)
      case 'profiles': {
        const [profile] = await query('SELECT * FROM public.profiles')
        return profile ? reply(profile) : reply({ code: 'PGRST116' }, 406)
      }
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
  const resend = page.getByRole('button', { name: 'Resend confirmation email' })
  assert.equal(await resend.count(), 0)
  await page.locator('input[type=password]').fill(password)
  if (role === 'customer') {
    await page.locator('button[type=submit]').click()
    await resend.waitFor()
    assert.equal(resendCount, 0)
    await resend.click()
    await page.getByText(/Request received/).waitFor()
    assert.equal(resendCount, 1)
    assert.ok(await page.getByRole('button', { name: /Resend available/ }).isDisabled())
    await email.fill('changed@example.test')
    assert.equal(await page.getByText(/Confirm your email before/).count(), 0)
    await email.fill(user.email)
    awaitingConfirmation = false
  }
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
  if (role === 'customer') {
    await checkEmailLinks(page, token,
      () => db.query('UPDATE public.profiles SET is_active=false WHERE id=$1', [user.id]),
      () => passwordChanges)
  }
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
