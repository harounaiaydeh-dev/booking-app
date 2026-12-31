/** Every call the customer’s pages make goes through this file, so they never deal with web requests directly. */

import { call } from './http'

export interface Service {
  id: number
  name: string
  /** What is included. Empty when the detailer wrote nothing. */
  description: string
  priceCents: number
  durationMinutes: number
}

export const WEEKDAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'] as const
export type Weekday = (typeof WEEKDAYS)[number]

/** Times are “09:00”. A weekday that is missing is a closed day. */
export type WeeklyHours = Partial<Record<Weekday, { opensAt: string; closesAt: string }>>

/** What the customer picked, before giving their details. */
export interface ChosenJob {
  service: Service
  startsAt: string
}

export interface Customer {
  name: string
  email: string
  phone: string
  address: string
}

export interface Booking {
  serviceName: string
  priceCents: number
  startsAt: string
  endsAt: string
  status: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
}

export interface Confirmation extends Omit<Booking, 'status'> {
  cancelToken: string
}

export function listServices(signal?: AbortSignal): Promise<Service[]> {
  return call('/api/services', { signal })
}

export async function findOpenTimes(serviceId: number, date: string, signal?: AbortSignal): Promise<string[]> {
  const query = new URLSearchParams({ serviceId: String(serviceId), date })
  const { startTimes } = await call<{ startTimes: string[] }>(`/api/availability?${query}`, { signal })
  return startTimes
}

/** The first time that is open on any day. Undefined when everything is booked. */
export async function findNextOpenTime(serviceId: number, signal?: AbortSignal): Promise<string | undefined> {
  const { startsAt } = await call<{ startsAt: string | null }>(`/api/availability/next?serviceId=${serviceId}`, {
    signal,
  })
  return startsAt ?? undefined
}

export function findHours(signal?: AbortSignal): Promise<WeeklyHours> {
  return call('/api/hours', { signal })
}

export function bookJob(serviceId: number, startsAt: string, customer: Customer): Promise<Confirmation> {
  return call('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ serviceId, startsAt, customer }),
  })
}

export function findBooking(token: string, signal?: AbortSignal): Promise<Booking> {
  return call(`/api/bookings/${encodeURIComponent(token)}`, { signal })
}

export function cancelBooking(token: string): Promise<Booking> {
  return call(`/api/bookings/${encodeURIComponent(token)}/cancel`, { method: 'POST' })
}
