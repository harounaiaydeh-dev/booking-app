import type { Customer } from './api/bookingApi'

export type CustomerField = keyof Customer

export const NO_DETAILS: Customer = { name: '', email: '', phone: '', address: '' }

/** What to tell the customer about each field, whether this page or the backend noticed the problem. */
export const HOW_TO_FIX: Record<CustomerField, string> = {
  address: 'Enter the address where the car will be.',
  name: 'Enter your name.',
  phone: 'Enter a phone number we can reach you on.',
  email: 'Enter an email address, like name@example.com.',
}

/** The fields in the order they appear on the page. */
export const FIELDS = Object.keys(HOW_TO_FIX) as CustomerField[]

/** Catches simple mistakes before sending. The backend checks everything again. */
export function fieldsToFix(customer: Customer): CustomerField[] {
  return FIELDS.filter((field) => {
    const value = customer[field].trim()
    return value === '' || (field === 'email' && !/^\S+@\S+$/.test(value))
  })
}
