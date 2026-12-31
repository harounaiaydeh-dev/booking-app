import { useState } from 'react'
import type { CarPair } from '../car/pictures'
import { WipedCar } from '../car/WipedCar'
import { cssVariables } from '../cssVariables'

interface DragToCleanProps {
  car: CarPair
  /** What the picture shows, such as “the wheels”. */
  what: string
  /** How much of it is clean at first, from the left, as a percentage. */
  start: number
  alt?: string
}

/** A dirty car that the customer can wipe clean. It is a slider, so it also works with the arrow keys. */
export function DragToClean({ car, what, start, alt }: DragToCleanProps) {
  const [cleaned, setCleaned] = useState(start)
  return (
    <div className="drag-to-clean" style={cssVariables({ '--cleaned': `${cleaned}%` })}>
      <WipedCar car={car} cleaned={cleaned} alt={alt} />
      <input
        type="range"
        aria-label={`Drag to clean ${what}`}
        value={cleaned}
        onChange={(event) => setCleaned(Number(event.target.value))}
      />
      <div className="edge">
        <span className="handle">
          <svg viewBox="0 0 38 20" fill="none" stroke="currentColor" strokeWidth="3.5">
            <path d="M11 2 3 10l8 8M27 2l8 8-8 8" />
          </svg>
        </span>
      </div>
    </div>
  )
}
