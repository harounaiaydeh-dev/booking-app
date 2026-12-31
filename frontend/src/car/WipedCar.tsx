import { cssVariables } from '../cssVariables'
import { Photo } from './Photo'
import type { CarPair } from './pictures'
import './WipedCar.css'

interface WipedCarProps {
  car: CarPair
  /** How much of the car is clean, from the left, as a percentage. */
  cleaned: number
  alt?: string
}

/** The dirty car lies on top of the clean one and is cut away from the left. */
export function WipedCar({ car, cleaned, alt }: WipedCarProps) {
  return (
    <div className="wiped-car" style={cssVariables({ '--cleaned': `${cleaned}%` })}>
      <Photo picture={car.clean} alt={alt} />
      <Photo picture={car.dirty} className="dirt" />
    </div>
  )
}
