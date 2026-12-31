/** The same limits as the backend. */
const HIGHEST_PRICE_CENTS = 10_000_000
const MINUTES_IN_A_DAY = 24 * 60
export const LONGEST_DESCRIPTION = 150

/** Reads “80” or “79.50” as cents. Returns undefined when it is not a price a service can have. */
export function readPrice(text: string): number | undefined {
  const price = text.trim()
  if (!/^\d+(\.\d{1,2})?$/.test(price)) {
    return undefined
  }
  const cents = Math.round(Number(price) * 100)
  return cents > 0 && cents <= HIGHEST_PRICE_CENTS ? cents : undefined
}

/** Reads whole minutes. Returns undefined when it is not a length a service can have. */
export function readLength(text: string): number | undefined {
  const minutes = /^\d+$/.test(text.trim()) ? Number(text) : 0
  return minutes > 0 && minutes <= MINUTES_IN_A_DAY ? minutes : undefined
}
