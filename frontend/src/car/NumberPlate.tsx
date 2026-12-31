import './NumberPlate.css'

/** The size of the picture, and where its number plate is: the text is tilted to lie flat on it. */
export interface PlatePosition {
  width: number
  height: number
  matrix: string
}

export const ON_SIDE: PlatePosition = {
  width: 1900,
  height: 1798,
  matrix: 'matrix(.156 .00832 -.00448 .16851 212.24 1259.84)',
}
export const ON_BOOKED_WIDE: PlatePosition = {
  width: 2630,
  height: 1169,
  matrix: 'matrix(.16831 .00897 -.00483 .18182 778.99 603.33)',
}
export const ON_BOOKED_PHONE: PlatePosition = {
  width: 1170,
  height: 1005,
  matrix: 'matrix(.10703 .00571 -.00307 .11565 78.84 686.54)',
}

/** Writes on the car’s number plate. It covers the picture below it exactly. */
export function NumberPlate({ text, on, className = '' }: { text: string; on: PlatePosition; className?: string }) {
  return (
    <svg
      className={`number-plate ${className}`}
      viewBox={`0 0 ${on.width} ${on.height}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <text transform={on.matrix} x="520" y="250" textAnchor="middle">
        {text}
      </text>
    </svg>
  )
}
