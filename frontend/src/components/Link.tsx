import { useContext, type MouseEvent, type ReactNode } from 'react'
import { GoToContext } from '../usePath'

interface LinkProps {
  /** Such as “/detailer”, or “/#work” for a part of the main page. */
  to: string
  className?: string
  children: ReactNode
}

/** A real link, so it can be opened in a new tab, that changes the page without loading everything again. */
export function Link({ to, className, children }: LinkProps) {
  const goTo = useContext(GoToContext)

  function follow(event: MouseEvent) {
    const inNewTab = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    // The browser itself scrolls to a part of the page that is already open.
    const onThisPage = to.startsWith(`${window.location.pathname}#`)
    if (!inNewTab && !onThisPage) {
      event.preventDefault()
      goTo(to)
    }
  }

  return (
    <a href={to} className={className} onClick={follow}>
      {children}
    </a>
  )
}
