import { useState, type FormEvent } from 'react'
import type { Service } from '../api/bookingApi'
import { changeService } from '../api/detailerApi'
import { readLength, readPrice } from '../serviceSettings'
import { useSaving } from '../useSaving'
import { SaveResult } from './SaveResult'

export function ServiceEditor({ service }: { service: Service }) {
  const [price, setPrice] = useState(String(service.priceCents / 100))
  const [length, setLength] = useState(String(service.durationMinutes))
  const [checked, setChecked] = useState(false)
  const { saving, save, reset } = useSaving()
  const cents = readPrice(price)
  const minutes = readLength(length)

  function submit(event: FormEvent) {
    event.preventDefault()
    setChecked(true)
    if (cents !== undefined && minutes !== undefined) {
      void save(() => changeService(service.id, cents, minutes))
    }
  }

  function number(name: string, label: string, value: string, onChange: (value: string) => void, problem?: string) {
    const id = `${name}-${service.id}`
    const input = (
      <input
        id={id}
        className={value.length > 4 ? 'many-digits' : undefined}
        inputMode="decimal"
        value={value}
        aria-invalid={!!problem}
        aria-describedby={problem ? `${id}-problem` : undefined}
        onChange={(event) => {
          reset()
          onChange(event.target.value)
        }}
      />
    )
    return (
      <div className="field">
        <label htmlFor={id}>{label}</label>
        <div className={`with-unit ${name}`}>{name === 'price' ? <>${input}</> : <>{input} minutes</>}</div>
        {problem && (
          <p className="message" id={`${id}-problem`}>
            {problem}
          </p>
        )}
      </div>
    )
  }

  return (
    <form className="service-editor" aria-label={service.name} noValidate onSubmit={submit}>
      <h3>{service.name}</h3>
      {number('price', 'Price', price, setPrice, checked && !cents ? 'Enter a price above $0.' : undefined)}
      {number('length', 'Length', length, setLength, checked && !minutes ? 'Enter 1 to 1,440 minutes.' : undefined)}
      <div className="save">
        <button disabled={saving.state === 'saving'}>
          Save
        </button>
        <SaveResult saving={saving} />
      </div>
    </form>
  )
}
