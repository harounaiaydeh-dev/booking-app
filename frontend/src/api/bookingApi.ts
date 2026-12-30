/** Every call to the backend goes through this file, so the pages never deal with web requests directly. */

export interface Service {
  id: number
  name: string
  priceCents: number
  durationMinutes: number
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

/** The backend answered, and the answer was no. */
export class ApiError extends Error {
  readonly status: number
  /** One entry for each field that is not valid, such as “customer.phone”. */
  readonly fields: string[]

  constructor(status: number, message: string, fields: string[]) {
    super(message)
    this.status = status
    this.fields = fields
  }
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

async function call<T>(path: string, options: RequestInit): Promise<T> {
  const response = await fetch(path, options)
  if (response.ok) {
    return (await response.json()) as T
  }
  const problem = (await response.json().catch(() => ({}))) as { detail?: string; errors?: Record<string, string> }
  throw new ApiError(
    response.status,
    problem.detail ?? 'Something went wrong. Please try again.',
    Object.keys(problem.errors ?? {}),
  )
}
