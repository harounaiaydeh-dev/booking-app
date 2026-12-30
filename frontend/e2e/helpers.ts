import { expect, test, type APIRequestContext } from '@playwright/test'

export const SAM = {
  name: 'Sam Lee',
  email: 'sam@example.com',
  phone: '416-555-0100',
  address: '1 Example Street, Toronto',
}

/** A Monday some weeks ahead. Each test and each screen size gets its own, so they never compete for a time. */
export function mondayFor(testNumber: number): string {
  const weeks = 2 + testNumber * 2 + (test.info().project.name === 'phone' ? 1 : 0)
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + ((8 - date.getUTCDay()) % 7) + weeks * 7)
  return date.toISOString().slice(0, 10)
}

export async function bookThroughApi(request: APIRequestContext, startsAt: string): Promise<string> {
  const response = await request.post('/api/bookings', { data: { serviceId: 1, startsAt, customer: SAM } })
  expect(response.status()).toBe(201)
  return ((await response.json()) as { cancelToken: string }).cancelToken
}

export async function firstOpenTime(request: APIRequestContext, date: string): Promise<string> {
  const response = await request.get(`/api/availability?serviceId=1&date=${date}`)
  return ((await response.json()) as { startTimes: string[] }).startTimes[0] ?? ''
}
