import type { ReactNode } from 'react'

interface ChoiceProps {
  group: string
  value: string
  chosen: boolean
  onChoose: () => void
  className: string
  children: ReactNode
}

/** A radio button drawn as a card, so arrow keys and screen readers work the way they do everywhere else. */
export function Choice({ group, value, chosen, onChoose, className, children }: ChoiceProps) {
  return (
    <label className={`choice ${className}`}>
      <input type="radio" name={group} value={value} checked={chosen} onChange={onChoose} />
      {children}
    </label>
  )
}
