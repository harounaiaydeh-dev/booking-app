import { execFileSync } from 'node:child_process'
import { expect, test, type Page } from '@playwright/test'
import { bookThroughApi, firstOpenTime, mondayFor } from './helpers'

const { DETAILER_EMAIL = '', DETAILER_PASSWORD = '' } = process.env

async function logIn(page: Page, path = '/detailer') {
  await page.goto(path)
  await page.getByLabel('Email').fill(DETAILER_EMAIL)
  await page.getByLabel('Password').fill(DETAILER_PASSWORD)
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible()
}

const openDay = (page: Page, date: string) => page.getByLabel('Date', { exact: true }).fill(date)
const stops = (page: Page) => page.getByRole('main').getByRole('listitem')

async function expectNoSidewaysScrolling(page: Page) {
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(sideways).toBeLessThanOrEqual(0)
}

/**
 * Moves a booking into the past, which the app itself never allows. Every run uses its own time between 2000 and 2021,
 * so runs never collide and the dashboard’s last 12 months stay untouched.
 */
function moveIntoThePast(token: string): string {
  const slot = Math.floor(Date.now() / 1000) % 40_000
  // Both screen sizes can run at the same moment, so each has its own days.
  const date = 1 + Math.floor(slot / 10) * 2 + (test.info().project.name === 'phone' ? 1 : 0)
  // From 14:00 to 23:00 UTC, the date is the same in Toronto.
  const day = new Date(Date.UTC(2000, 0, date, 14 + (slot % 10)))
  const sql = `UPDATE booking SET starts_at = '${day.toISOString()}',
    ends_at = timestamptz '${day.toISOString()}' + interval '30 minutes',
    blocked_until = timestamptz '${day.toISOString()}' + interval '45 minutes'
    WHERE cancel_token = '${token}'`
  const psql = 'psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --set ON_ERROR_STOP=1 --command "$0"'
  execFileSync('docker', ['compose', 'exec', '-T', 'database', 'sh', '-c', psql, sql], { cwd: '..' })
  return day.toISOString().slice(0, 10)
}

test('a wrong login is refused, and logging out closes the pages again', async ({ page }) => {
  await page.goto('/detailer/dashboard')
  await page.getByLabel('Email').fill(DETAILER_EMAIL)
  await page.getByLabel('Password').fill('not the password')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('alert')).toContainText('don’t match')

  await page.getByLabel('Password').fill(DETAILER_PASSWORD)
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()

  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible()
})

test('the login comes back when the session has ended', async ({ page, context }) => {
  await logIn(page)
  await context.clearCookies()

  await page.getByRole('button', { name: 'Next day' }).click()

  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible()
})

test('the detailer sees the day’s jobs in order, with the drives and the cancelled ones', async ({ page, request }) => {
  const date = mondayFor(8)
  const tokens = []
  for (let job = 0; job < 3; job++) {
    tokens.push(await bookThroughApi(request, await firstOpenTime(request, date)))
  }
  await request.post(`/api/bookings/${tokens[2]}/cancel`)

  await logIn(page)
  await openDay(page, date)

  await expect(page.getByRole('status')).toContainText('First stop at 9:00 am.')
  // Earlier runs leave cancelled jobs on the same day.
  const route = stops(page).filter({ hasNotText: 'Cancelled by the customer' })
  await expect(route.nth(0)).toContainText('9:00 am – 10:00 am')
  await expect(route.nth(0)).toContainText('You can complete this job once it starts.')
  await expect(route.nth(1)).toHaveText('30 minutes to drive')
  await expect(route.nth(2)).toContainText('10:30 am – 11:30 am')
  await expect(stops(page).filter({ hasText: 'Cancelled by the customer' }).first()).toBeVisible()
  await expect(page.getByRole('link', { name: '416-555-0100' }).first()).toHaveAttribute('href', 'tel:416-555-0100')
  await expect(page.getByRole('link', { name: '1 Example Street, Toronto' }).first()).toHaveAttribute(
    'href',
    /maps.*query=1\+Example\+Street/,
  )
  await expectNoSidewaysScrolling(page)

  // Leaves the day free for the next run.
  await Promise.all(tokens.slice(0, 2).map((token) => request.post(`/api/bookings/${token}/cancel`)))
})

test('the heading never stands above the jobs of another day', async ({ page }) => {
  await logIn(page)
  await openDay(page, '2001-01-01')
  const heading = page.getByRole('heading', { level: 1 })
  await expect(heading).toHaveText('Monday 1 January')

  let answer = () => {}
  const waiting = new Promise<void>((resolve) => (answer = resolve))
  await page.route('**/api/admin/schedule?date=2001-01-02', async (route) => {
    await waiting
    await route.continue()
  })
  const nextDay = page.getByRole('button', { name: 'Tuesday 2 January' })
  await nextDay.click()
  await expect(nextDay).toHaveAttribute('aria-pressed', 'true')
  await expect(heading).toHaveText('Monday 1 January')

  answer()
  await expect(heading).toHaveText('Tuesday 2 January')
})

test('the detailer completes a job, and it stays completed', async ({ page, request }) => {
  const token = await bookThroughApi(request, await firstOpenTime(request, mondayFor(9)))
  const date = moveIntoThePast(token)
  await logIn(page)
  await openDay(page, date)

  const stop = stops(page).filter({ has: page.getByRole('button', { name: 'Mark as completed' }) })
  await stop.getByRole('button').click()

  await expect(page.getByText('✓ Completed')).toBeFocused()
  await page.reload()
  await openDay(page, date)
  await expect(page.getByText('✓ Completed').first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mark as completed' })).toHaveCount(0)
})

test('the detailer changes a service, and mistakes are explained first', async ({ page }) => {
  // Both screen sizes share one database, so only one of them changes the price.
  test.skip(test.info().project.name === 'phone')
  await logIn(page, '/detailer/services')
  const service = page.getByRole('form', { name: 'Full detail' })
  const price = service.getByLabel('Price')
  const included = service.getByLabel('What’s included')
  const original = await price.inputValue()
  const originalText = await included.inputValue()

  await price.fill('0')
  await service.getByLabel('Length').fill('1.5')
  await service.getByRole('button', { name: 'Save' }).click()
  await expect(service).toContainText('Enter a price above $0.')
  await expect(service).toContainText('Enter 1 to 1,440 minutes.')

  await price.fill('249.50')
  await service.getByLabel('Length').fill('210')
  await included.fill('Everything,\nand a new smell')
  await service.getByRole('button', { name: 'Save' }).click()
  await expect(service).toContainText('✓ Saved')

  await page.goto('/')
  const offer = page.getByRole('radio', { name: 'Full detail' }).locator('..')
  await expect(offer).toContainText('$249.50')
  await expect(offer).toContainText('Everything, and a new smell')

  await page.goto('/detailer/services')
  await price.fill(original)
  await included.fill(originalText)
  await service.getByRole('button', { name: 'Save' }).click()
  await expect(service).toContainText('✓ Saved')
})

test('working hours that end before they start are refused', async ({ page }) => {
  await logIn(page, '/detailer/services')
  const hours = page.getByRole('form', { name: 'Working hours' })
  const closes = hours.getByLabel('Wednesday closes')
  const original = await closes.inputValue()

  await closes.fill('08:00')
  await hours.getByRole('button', { name: 'Save hours' }).click()
  await expect(hours).toContainText('Closing time must be after opening time.')
  await expect(hours).not.toContainText('✓ Saved')

  await closes.fill(original)
  await hours.getByRole('button', { name: 'Save hours' }).click()
  await expect(hours).toContainText('✓ Saved')
  await expectNoSidewaysScrolling(page)
})

test('a new day off warns about jobs that are already booked', async ({ page, request }) => {
  const date = mondayFor(10)
  const token = await bookThroughApi(request, await firstOpenTime(request, date))
  await logIn(page, '/detailer/services')
  const daysOff = page.getByRole('form', { name: 'Days off' })

  await daysOff.getByLabel('New day off').fill(date)
  await daysOff.getByRole('button', { name: 'Add day off' }).click()

  await expect(daysOff.getByRole('alert')).toContainText('is now a day off, but 1 job is already booked.')
  expect(await firstOpenTime(request, date)).toBe('')

  const added = daysOff.getByRole('listitem').filter({ hasText: date.slice(0, 4) })
  const before = await added.count()
  await added.last().getByRole('button').click()
  await expect(added).toHaveCount(before - 1)
  expect(await firstOpenTime(request, date)).not.toBe('')
  await request.post(`/api/bookings/${token}/cancel`)
})

test('the dashboard shows the figures, and says so when there are none', async ({ page }) => {
  // The backend tests add up the figures. This test is about how the page shows them.
  const months = Array.from({ length: 12 }, (_, index) => `2027-${String(index + 1).padStart(2, '0')}`)
  let stats = {
    revenue: months.map((month) => ({ month, cents: month === '2027-07' ? 312_050 : 48_000 })),
    popularServices: [
      { name: 'Exterior wash', jobs: 96 },
      { name: 'Full detail', jobs: 28 },
    ],
    customers: 121,
    repeatCustomers: 41,
    bookings: 201,
    cancelledBookings: 14,
  }
  await page.route('**/api/admin/stats', (route) => route.fulfill({ json: stats }))
  await logIn(page, '/detailer/dashboard')

  const main = page.getByRole('main')
  await expect(main).toContainText('January 2027 to December 2027')
  await expect(main).toContainText('$8,400.50')
  await expect(main).toContainText('41 of 121 customers had more than one job.')
  await expect(main).toContainText('14 of 201 bookings were cancelled.')
  await page.getByRole('listitem', { name: 'July: $3,120.50' }).hover()
  await expect(page.getByText('Jul: $3,120.50')).toBeVisible()
  await expectNoSidewaysScrolling(page)

  // The longest percentage must not run into the text beside it, and the last month’s label must stay on the page.
  stats = {
    ...stats,
    repeatCustomers: stats.customers,
    revenue: months.map((month) => ({ month, cents: month === '2027-12' ? 1_250_000 : 48_000 })),
  }
  await page.reload()
  const longest = page.getByText('100%')
  expect(await longest.evaluate((figure) => figure.scrollWidth - figure.clientWidth)).toBeLessThanOrEqual(0)
  const label = page.getByRole('listitem', { name: 'December' }).getByText('$12,500').first()
  expect(await label.evaluate((text) => text.getBoundingClientRect().right - window.innerWidth)).toBeLessThanOrEqual(0)

  stats = {
    ...stats,
    revenue: months.map((month) => ({ month, cents: 0 })),
    popularServices: [],
    customers: 0,
    repeatCustomers: 0,
    bookings: 0,
    cancelledBookings: 0,
  }
  await page.reload()
  await expect(main).toContainText('No completed jobs yet.')
})
