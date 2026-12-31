import type { InputHTMLAttributes } from 'react'
import type { Customer } from '../api/bookingApi'
import { HOW_TO_FIX, type CustomerField } from '../customerDetails'

interface CustomerFieldsProps {
  customer: Customer
  toFix: CustomerField[]
  onChange: (field: CustomerField, value: string) => void
}

export function CustomerFields({ customer, toFix, onChange }: CustomerFieldsProps) {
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
          onChange={(event) => onChange(name, event.target.value)}
        />
        {wrong && (
          <p className="problem" id={`${name}-problem`}>
            {HOW_TO_FIX[name]}
          </p>
        )}
      </div>
    )
  }

  // The longest values match what the backend accepts.
  return (
    <>
      {field('address', 'Address', { autoComplete: 'street-address', maxLength: 300 })}
      <h2>Who should we ask for?</h2>
      {field('name', 'Name', { autoComplete: 'name', maxLength: 100 })}
      <div className="pair">
        {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel', maxLength: 30 })}
        {field('email', 'Email', { type: 'email', autoComplete: 'email', maxLength: 254 })}
      </div>
    </>
  )
}
