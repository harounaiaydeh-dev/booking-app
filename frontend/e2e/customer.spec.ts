import { expect, test, type Page } from '@playwright/test'
import { bookThroughApi, firstOpenTime, mondayFor, SAM } from './helpers'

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
const bookButton = (page: Page) => page.getByRole('button', { name: /^Book \w+day at/ })
const receipt = (page: Page) => page.getByRole('complementary', { name: 'Your booking' })

/** Does the first of the two booking pages, and returns the chosen time. */
async function chooseJob(page: Page, date: string, service = 'Exterior wash'): Promise<string> {
  await page.getByRole('radio', { name: service }).check()
  await chooseDate(page, date)
  const first = times(page).and(page.locator(`[value^="${date}"]`)).first()
  await first.check()
  const startsAt = await first.inputValue()
  await page.getByRole('button', { name: 'Book it' }).click()
  await expect(page.getByRole('heading', { name: 'Where’s the car?' })).toBeFocused()
  return startsAt
}

async function expectNoSidewaysScrolling(page: Page) {
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(sideways).toBeLessThanOrEqual(0)
}

async function cancelOnPage(page: Page) {
  await page.getByRole('button', { name: 'Cancel booking' }).click()
  await page.getByRole('button', { name: 'Yes, cancel it' }).click()
}

test('a customer books a job, keeps the private link and cancels with it', async ({ page }) => {
  await page.goto('/')
  await expectNoSidewaysScrolling(page)
  const startsAt = await chooseJob(page, mondayFor(0), 'Interior detail')
  await expect(receipt(page)).toContainText('$150')
  await fillInDetails(page)
  await expectNoSidewaysScrolling(page)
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
  await expect(page.locator(`input[value="${startsAt}"]`)).toBeVisible()
})

test('the main page shows the next open time, the prices and the opening hours', async ({ page }) => {
  await page.route('**/api/availability/next?*', (route) =>
    route.fulfill({ json: { startsAt: '2027-05-03T09:30:00-04:00' } }),
  )
  await page.route('**/api/hours', (route) => {
    const weekday = { opensAt: '09:00:00', closesAt: '17:00:00' }
    const saturday = { opensAt: '10:00:00', closesAt: '14:30:00' }
    return route.fulfill({ json: { SATURDAY: saturday, WEDNESDAY: weekday, MONDAY: weekday, TUESDAY: weekday } })
  })
  await page.goto('/')

  await expect(page.getByRole('main')).toContainText('Monday 3 May, 9:30 am')
  await expect(page.getByRole('main')).toContainText('From $80')
  await expect(page.getByRole('main')).toContainText('Monday to Wednesday, 9:00 am to 5:00 pm. Saturday, 10:00 am to 2:30 pm.')
  // The first day on offer is the one with the next open time.
  await expect(page.getByLabel('Date', { exact: true })).toHaveValue('2027-05-03')
})

test('the main page says so when everything is booked', async ({ page }) => {
  await page.route('**/api/availability/next?*', (route) => route.fulfill({ json: { startsAt: null } }))
  await page.goto('/')

  await expect(page.getByText('Fully booked')).toBeVisible()
})

test('links lead to the parts of the main page, also from other pages', async ({ page }) => {
  const booking = page.getByRole('region', { name: 'Services and booking' })
  const bookATime = page.getByRole('link', { name: 'Book a time' }).first()
  await page.goto('/')
  await expect(booking).not.toBeInViewport()
  await bookATime.click()
  await expect(booking).toBeInViewport({ ratio: 0.3 })
  await expect(page).toHaveURL('/#book')
  // Going back while the page still scrolls would be a race.
  await expect.poll(async () => Math.abs((await booking.boundingBox())?.y ?? Infinity)).toBeLessThan(2)
  await page.goBack()
  await expect(booking).not.toBeInViewport()

  await page.goto('/booking/not-a-real-token')
  await bookATime.click()
  await expect(booking).toBeFocused()
  await expect(booking).toBeInViewport({ ratio: 0.3 })

  // Without a chosen job, this address shows the main page, too.
  await page.goto('/details')
  await bookATime.click()
  await expect(booking).toBeInViewport({ ratio: 0.3 })
  await expect(page).toHaveURL('/#book')
})

test('every picture of our work can be wiped clean on its own', async ({ page }) => {
  await page.goto('/')
  const wheels = page.getByRole('slider', { name: 'Drag to clean the wheels' })
  const front = page.getByRole('slider', { name: 'Drag to clean the front' })
  const before = await front.inputValue()

  await wheels.press('End')

  await expect(wheels).toHaveValue('100')
  await expect(front).toHaveValue(before)
})

test('a customer whose time was just taken keeps their details and chooses another', async ({ page, request }) => {
  await page.goto('/')
  const wanted = await chooseJob(page, mondayFor(1))
  await fillInDetails(page)
  const otherCustomer = await bookThroughApi(request, wanted)

  await bookButton(page).click()

  await expect(page.getByRole('alert')).toContainText('has just been taken')
  await expect(page.getByLabel('Address')).toHaveValue(SAM.address)
  await page.getByRole('button', { name: 'Choose another time' }).click()
  const another = page.getByRole('group', { name: 'Other times' }).getByRole('button').first()
  await expect(another).toBeFocused()

  await another.click()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(bookButton(page)).toBeFocused()
  await bookButton(page).click()
  await expect(page.getByRole('heading', { name: 'You’re booked' })).toBeVisible()

  await page.getByRole('button', { name: 'Open my booking' }).click()
  await cancelOnPage(page)
  await expect(page.getByRole('heading', { name: 'Booking cancelled' })).toBeVisible()
  await request.post(`/api/bookings/${otherCustomer}/cancel`)
})

test('missing details are named, and the first one gets the focus', async ({ page }) => {
  await page.goto('/')
  await chooseJob(page, mondayFor(2))
  await fillInDetails(page)
  await page.getByLabel('Phone').fill(' ')
  await page.getByLabel('Email').fill('sam')
  await bookButton(page).click()

  await expect(page.getByText('Enter a phone number we can reach you on.')).toBeVisible()
  await expect(page.getByText('Enter an email address, like name@example.com.')).toBeVisible()
  await expect(page.getByLabel('Phone')).toBeFocused()
  await expect(page.getByLabel('Phone')).toHaveAccessibleDescription('Enter a phone number we can reach you on.')

  await page.getByLabel('Phone').fill(SAM.phone)
  await expect(page.getByText('Enter a phone number we can reach you on.')).toHaveCount(0)
})

test('the old times stay until the new ones are there, and can’t be booked', async ({ page }) => {
  await page.goto('/')
  await chooseDate(page, mondayFor(0))
  const oldTime = times(page).and(page.locator(`[value^="${mondayFor(0)}"]`)).first()
  await expect(oldTime).toBeChecked()

  let answer = () => {}
  const waiting = new Promise<void>((resolve) => (answer = resolve))
  await page.route('**/api/availability?*', async (route) => {
    await waiting
    await route.continue()
  })
  await page.getByLabel('Date', { exact: true }).fill(mondayFor(1))
  await page.getByRole('button', { name: 'Book it' }).click()
  await expect(page.getByRole('alert')).toHaveText('Choose a time for your booking.')
  await expect(oldTime).toBeVisible()
  await expect(page).toHaveURL('/')

  answer()
  await expect(times(page).and(page.locator(`[value^="${mondayFor(1)}"]`)).first()).toBeChecked()
  await expect(oldTime).toBeHidden()
  await expect(page.getByRole('alert')).toBeHidden()
})

test('people who asked for less motion get no fades', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    document.startViewTransition = () => {
      throw new Error('This would move.')
    }
  })
  await page.goto('/')
  await chooseJob(page, mondayFor(0))
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Drag the dirt off' })).toBeVisible()
})

test('a day without open times offers the next day', async ({ page }) => {
  const sunday = new Date(mondayFor(3))
  sunday.setUTCDate(sunday.getUTCDate() - 1)
  await page.goto('/')
  await chooseDate(page, sunday.toISOString().slice(0, 10))

  await expect(page.getByText('No open times on Sunday')).toBeVisible()
  await page.getByRole('button', { name: 'Book it' }).click()
  await expect(page.getByRole('alert')).toContainText('Choose a time')
  await page.getByRole('button', { name: 'Show Monday' }).click()

  await expect(times(page).first()).toBeVisible()
})

test('a lost connection keeps the details and says what to do', async ({ page }) => {
  await page.goto('/')
  await chooseJob(page, mondayFor(4))
  await fillInDetails(page)
  await page.route('**/api/bookings', (route) => route.abort())

  await bookButton(page).click()

  await expect(page.getByRole('alert')).toContainText('couldn’t confirm your booking')
  await expect(page.getByLabel('Name')).toHaveValue(SAM.name)
  await expect(bookButton(page)).toBeEnabled()
})

test('going back to change the job keeps the job and the details', async ({ page }) => {
  await page.goto('/')
  const startsAt = await chooseJob(page, mondayFor(6), 'Full detail')
  await fillInDetails(page)

  await page.goBack()
  await expect(page.getByRole('region', { name: 'Services and booking' })).toBeInViewport({ ratio: 0.3 })
  await expect(page.getByRole('radio', { name: 'Full detail' })).toBeChecked()
  await expect(page.locator(`input[value="${startsAt}"]`)).toBeChecked()
  await page.getByRole('radio', { name: 'Interior detail' }).check()
  await page.getByRole('button', { name: 'Book it' }).click()

  await expect(receipt(page)).toContainText('Interior detail')
  await expect(page.getByLabel('Email')).toHaveValue(SAM.email)
})

test('refreshing the second page starts at the first one again', async ({ page }) => {
  await page.goto('/details')

  await expect(page.getByRole('heading', { name: 'Drag the dirt off' })).toBeVisible()
})

test('the dirt can be dragged off the car, also with the keyboard', async ({ page }) => {
  await page.goto('/')
  const slider = page.getByRole('slider', { name: 'Drag to clean the car' })
  const box = await slider.boundingBox()
  if (!box) {
    throw new Error('The car is not on the page')
  }

  await page.mouse.move(box.x + box.width * 0.56, box.y + box.height * 0.66)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.66, { steps: 5 })
  await page.mouse.up()
  expect(Number(await slider.inputValue())).toBeGreaterThan(80)

  await slider.press('Home')
  await expect(slider).toHaveValue('0')
  await slider.press('ArrowRight')
  await expect(slider).toHaveValue('1')
})

test('every good answer cleans more of the car', async ({ page }) => {
  await page.goto('/')
  await chooseJob(page, mondayFor(7))
  const cleaned = () =>
    page.locator('.wiped-car').evaluate((car) => parseFloat(getComputedStyle(car).getPropertyValue('--cleaned')))
  expect(await cleaned()).toBe(0)

  await page.getByLabel('Address').fill(SAM.address)
  await expect.poll(cleaned).toBeGreaterThan(0)
  await fillInDetails(page)
  await expect.poll(cleaned).toBe(100)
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
