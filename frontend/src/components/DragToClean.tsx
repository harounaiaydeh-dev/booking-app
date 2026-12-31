import { useState } from 'react'
import { HERO } from '../car/pictures'
import { WipedCar } from '../car/WipedCar'
import { cssVariables } from '../cssVariables'
import { Brand } from './Brand'
import { PageTitle } from './PageTitle'

/** The dirty car that the customer can wipe clean. It is a slider, so it also works with the arrow keys. */
export function DragToClean({ returning }: { returning: boolean }) {
  const [cleaned, setCleaned] = useState(56)
  return (
    <div className="scene drag-to-clean" style={cssVariables({ '--cleaned': `${cleaned}%` })}>
      <Brand />
      <WipedCar car={HERO} cleaned={cleaned} alt="A grey Audi RS6, clean on the left and muddy on the right" />
      <PageTitle tab="Book a car detail" focus={returning}>
        {'Drag the\ndirt off'}
      </PageTitle>
      <input
        type="range"
        aria-label="Drag to clean the car"
        value={cleaned}
        onChange={(event) => setCleaned(Number(event.target.value))}
      />
      <div className="edge">
        <span className="handle">
          <svg width="38" height="20" viewBox="0 0 38 20" fill="none" stroke="currentColor" strokeWidth="3.5">
            <path d="M11 2 3 10l8 8M27 2l8 8-8 8" />
          </svg>
        </span>
      </div>
    </div>
  )
}
