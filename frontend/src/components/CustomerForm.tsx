import type { InputHTMLAttributes } from 'react'
import type { Customer } from '../api/bookingApi'
import { HOW_TO_FIX, type CustomerField } from '../customerDetails'

interface CustomerFormProps {
  customer: Customer
  toFix: CustomerField[]
  onChange: (customer: Customer) => void
}

export function CustomerForm({ customer, toFix, onChange }: CustomerFormProps) {
  function field(name: CustomerField, label: string, input: InputHTMLAttributes<HTMLInputElement>) {
    const wrong = toFix.includes(name)
    return (
      <div className="field">
        <label htmlFor={name}>{label}</label>
        <input
          {...input}
          id={name}
          value={customer[name]}
          aria-invalid={wrong}
          aria-describedby={wrong ? `${name}-problem` : undefined}
          onChange={(event) => onChange({ ...customer, [name]: event.target.value })}
        />
        {wrong && (
          <span className="problem" id={`${name}-problem`}>
            {HOW_TO_FIX[name]}
          </span>
        )}
      </div>
    )
  }

  // The longest values match what the backend accepts.
  return (
    <fieldset>
      <legend>Where should we come?</legend>
      {field('address', 'Address', { autoComplete: 'street-address', maxLength: 300 })}
      <div className="pair">
        {field('name', 'Name', { autoComplete: 'name', maxLength: 100 })}
        {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel', maxLength: 30 })}
      </div>
      {field('email', 'Email', { type: 'email', autoComplete: 'email', maxLength: 254 })}
    </fieldset>
  )
}
