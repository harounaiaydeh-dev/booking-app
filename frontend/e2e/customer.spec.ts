import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

const SAM = {
  name: 'Sam Lee',
  email: 'sam@example.com',
  phone: '416-555-0100',
  address: '1 Example Street, Toronto',
}

/** A Monday some weeks ahead. Each test and each screen size gets its own, so they never compete for a time. */
function mondayFor(testNumber: number): string {
  const weeks = 2 + testNumber * 2 + (test.info().project.name === 'phone' ? 1 : 0)
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + ((8 - date.getUTCDay()) % 7) + weeks * 7)
  return date.toISOString().slice(0, 10)
}

async function chooseDate(page: Page, date: string) {
  await page.getByRole('button', { name: 'Pick a later date' }).click()
  await page.getByLabel('Date', { exact: true }).fill(date)
}

async function fillInDetails(page: Page) {
  await page.getByLabel('Address').fill(SAM.address)
  await page.getByLabel('Name').fill(SAM.name)
  await page.getByLabel('Phone').fill(SAM.phone)
  await page.getByLabel('Email').fill(SAM.email)
}

const times = (page: Page) => page.getByRole('group', { name: 'Time', exact: true }).getByRole('radio')
const bookButton = (page: Page) => page.getByRole('button', { name: 'Book this time' })

async function chooseFirstTime(page: Page): Promise<string> {
  const first = times(page).first()
  await first.check()
  return (await first.getAttribute('value')) ?? ''
}

async function bookThroughApi(request: APIRequestContext, startsAt: string): Promise<string> {
  const response = await request.post('/api/bookings', { data: { serviceId: 1, startsAt, customer: SAM } })
  expect(response.status()).toBe(201)
  return ((await response.json()) as { cancelToken: string }).cancelToken
}

async function firstOpenTime(request: APIRequestContext, date: string): Promise<string> {
  const response = await request.get(`/api/availability?serviceId=1&date=${date}`)
  return ((await response.json()) as { startTimes: string[] }).startTimes[0] ?? ''
}

async function cancelOnPage(page: Page) {
  await page.getByRole('button', { name: 'Cancel booking' }).click()
  await page.getByRole('button', { name: 'Yes, cancel it' }).click()
}

test('a customer books a job, keeps the private link and cancels with it', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('radio', { name: 'Interior detail' }).check()
  await chooseDate(page, mondayFor(0))
  const startsAt = await chooseFirstTime(page)
  await expect(page.getByRole('complementary')).toContainText('$150')
  await fillInDetails(page)

  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(sideways).toBeLessThanOrEqual(0)

  await bookButton(page).click()

  await expect(page.getByRole('heading', { name: 'You’re booked' })).toBeFocused()
  const link = await page.getByLabel('Private link').inputValue()
  expect(link).toBe(page.url())

  // Refreshing must not lose the link, because it is not emailed.
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Your booking' })).toBeVisible()
  await expect(page.getByRole('main')).toContainText('Interior detail')

  await cancelOnPage(page)
  await expect(page.getByRole('heading', { name: 'Booking cancelled' })).toBeVisible()

  await page.getByRole('button', { name: 'Book another time' }).click()
  await page.getByRole('radio', { name: 'Interior detail' }).check()
  await chooseDate(page, mondayFor(0))
  await expect(times(page).first()).toHaveValue(startsAt)
})

test('a customer whose time was just taken keeps their details and chooses another', async ({ page, request }) => {
  await page.goto('/')
  await chooseDate(page, mondayFor(1))
  const wanted = await chooseFirstTime(page)
  await fillInDetails(page)
  const otherCustomer = await bookThroughApi(request, wanted)

  await bookButton(page).click()

  await expect(page.getByRole('alert')).toContainText('has just been taken')
  await expect(page.getByLabel('Address')).toHaveValue(SAM.address)
  await expect(page.locator(`input[value="${wanted}"]`)).toHaveCount(0)

  await chooseFirstTime(page)
  await expect(page.getByRole('alert')).toHaveCount(0)
  await bookButton(page).click()
  await expect(page.getByRole('heading', { name: 'You’re booked' })).toBeVisible()

  await page.getByRole('button', { name: 'Open my booking' }).click()
  await cancelOnPage(page)
  await expect(page.getByRole('heading', { name: 'Booking cancelled' })).toBeVisible()
  await request.post(`/api/bookings/${otherCustomer}/cancel`)
})

test('missing details are named, and the first one gets the focus', async ({ page }) => {
  await page.goto('/')
  await chooseDate(page, mondayFor(2))
  await bookButton(page).click()
  await expect(page.getByRole('alert')).toContainText('Choose a time')

  await chooseFirstTime(page)
  await fillInDetails(page)
  await page.getByLabel('Phone').fill(' ')
  await page.getByLabel('Email').fill('sam')
  await bookButton(page).click()

  await expect(page.getByText('Enter a phone number we can reach you on.')).toBeVisible()
  await expect(page.getByText('Enter an email address, like name@example.com.')).toBeVisible()
  await expect(page.getByLabel('Phone')).toBeFocused()
  await expect(page.getByLabel('Phone')).toHaveAccessibleDescription('Enter a phone number we can reach you on.')
})

test('a day without open times offers the next day', async ({ page }) => {
  const sunday = new Date(mondayFor(3))
  sunday.setUTCDate(sunday.getUTCDate() - 1)
  await page.goto('/')
  await chooseDate(page, sunday.toISOString().slice(0, 10))

  await expect(page.getByText('No open times on Sunday')).toBeVisible()
  await page.getByRole('button', { name: 'Show Monday' }).click()

  await expect(times(page).first()).toBeVisible()
})

test('a lost connection keeps the details and says what to do', async ({ page }) => {
  await page.goto('/')
  await chooseDate(page, mondayFor(4))
  await chooseFirstTime(page)
  await fillInDetails(page)
  await page.route('**/api/bookings', (route) => route.abort())

  await bookButton(page).click()

  await expect(page.getByRole('alert')).toContainText('couldn’t confirm your booking')
  await expect(page.getByLabel('Name')).toHaveValue(SAM.name)
  await expect(bookButton(page)).toBeEnabled()
})

test('a link that is not valid says so', async ({ page }) => {
  await page.goto('/booking/not-a-real-token')

  await expect(page.getByRole('heading', { name: 'This link doesn’t work' })).toBeVisible()
})

test('a booking cancelled in another tab is shown as cancelled', async ({ page, request }) => {
  const token = await bookThroughApi(request, await firstOpenTime(request, mondayFor(5)))
  await page.goto(`/booking/${token}`)
  await expect(page.getByRole('heading', { name: 'Your booking' })).toBeVisible()
  await request.post(`/api/bookings/${token}/cancel`)

  await cancelOnPage(page)

  await expect(page.getByRole('heading', { name: 'Booking cancelled' })).toBeVisible()
})
