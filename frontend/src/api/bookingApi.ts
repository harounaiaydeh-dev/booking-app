/** Every call the customer’s pages make goes through this file, so they never deal with web requests directly. */

import { call } from './http'

export interface Service {
  id: number
  name: string
  priceCents: number
  durationMinutes: number
}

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
