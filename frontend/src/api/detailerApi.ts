/** Every call the detailer’s pages make. They all need a login, except logging in itself. */

import type { Customer } from './bookingApi'
import { ApiError, call } from './http'

export interface Job {
  id: number
  serviceName: string
  priceCents: number
  startsAt: string
  endsAt: string
  travelMinutes: number
  status: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
  customer: Customer
}

export const WEEKDAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'] as const
export type Weekday = (typeof WEEKDAYS)[number]

/** Times are “09:00”. A weekday that is missing is a closed day. */
export type WeeklyHours = Partial<Record<Weekday, { opensAt: string; closesAt: string }>>

export interface Schedule {
  hours: WeeklyHours
  daysOff: string[]
}

export interface Stats {
  /** Months are “2027-05”, oldest first. */
  revenue: { month: string; cents: number }[]
  popularServices: { name: string; jobs: number }[]
  customers: number
  repeatCustomers: number
  bookings: number
  cancelledBookings: number
}

/** Sent to the window when the backend no longer accepts the login, for example after a restart. */
export const LOGGED_OUT = 'detailer-logged-out'

export async function isLoggedIn(signal?: AbortSignal): Promise<boolean> {
  try {
    await call('/api/admin/session', { signal })
    return true
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return false
    }
    throw error
  }
}

export async function logIn(email: string, password: string): Promise<void> {
  // Any answer from the backend brings the token that the login needs.
  await isLoggedIn()
  await call('/api/admin/login', {
    method: 'POST',
    headers: csrfHeader(),
    body: new URLSearchParams({ email, password }),
  })
}

export function logOut(): Promise<void> {
  return change('POST', '/logout')
}

export function listJobs(date: string, signal?: AbortSignal): Promise<Job[]> {
  return callAsDetailer(`/schedule?date=${date}`, { signal })
}

export function completeJob(id: number): Promise<void> {
  return change('POST', `/bookings/${id}/complete`)
}

export function changeService(id: number, priceCents: number, durationMinutes: number): Promise<void> {
  return change('PUT', `/services/${id}`, { priceCents, durationMinutes })
}

export function findSchedule(signal?: AbortSignal): Promise<Schedule> {
  return callAsDetailer('/hours', { signal })
}

export function saveHours(hours: WeeklyHours): Promise<void> {
  return change('PUT', '/hours', hours)
}

export async function addDayOff(date: string): Promise<number> {
  const { jobsStillBooked } = await change<{ jobsStillBooked: number }>('PUT', `/days-off/${date}`)
  return jobsStillBooked
}

export function removeDayOff(date: string): Promise<void> {
  return change('DELETE', `/days-off/${date}`)
}

export function findStats(signal?: AbortSignal): Promise<Stats> {
  return callAsDetailer('/stats', { signal })
}

function change<T = void>(method: 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> {
  return callAsDetailer(path, {
    method,
    headers: { 'Content-Type': 'application/json', ...csrfHeader() },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function callAsDetailer<T>(path: string, options: RequestInit): Promise<T> {
  try {
    return await call<T>(`/api/admin${path}`, options)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      window.dispatchEvent(new Event(LOGGED_OUT))
    }
    throw error
  }
}

/** Only this site can read the cookie, so sending its value back proves that the request comes from here. */
function csrfHeader(): Record<string, string> {
  const token = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith('XSRF-TOKEN='))
    ?.slice('XSRF-TOKEN='.length)
  return token ? { 'X-XSRF-TOKEN': token } : {}
}
