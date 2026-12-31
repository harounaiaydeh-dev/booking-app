import type { CSSProperties } from 'react'

/** Passes values to a stylesheet. React’s own type does not know about CSS variables. */
export function cssVariables(variables: Record<`--${string}`, string | number>): CSSProperties {
  return variables
}
