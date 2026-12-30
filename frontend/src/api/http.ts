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

export async function call<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, options)
  if (response.ok) {
    return (response.status === 204 ? undefined : await response.json()) as T
  }
  const problem = (await response.json().catch(() => ({}))) as { detail?: string; errors?: Record<string, string> }
  throw new ApiError(
    response.status,
    problem.detail ?? 'Something went wrong. Please try again.',
    Object.keys(problem.errors ?? {}),
  )
}
