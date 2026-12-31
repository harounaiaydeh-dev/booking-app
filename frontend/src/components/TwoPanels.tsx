import type { ReactNode } from 'react'

interface TwoPanelsProps {
  /** The yellow panel: what the page is and what the detailer can set. It stays in view while the rest scrolls. */
  yellow: ReactNode
  /** The rest of the page: a “black-panel”, or a picture of the car. */
  children: ReactNode
  className?: string
}

/** The frame of each of the detailer’s pages. */
export function TwoPanels({ yellow, children, className = '' }: TwoPanelsProps) {
  return (
    <main className={`two-panels ${className}`}>
      <div className="yellow-panel">
        <div className="stays">{yellow}</div>
      </div>
      {children}
    </main>
  )
}
