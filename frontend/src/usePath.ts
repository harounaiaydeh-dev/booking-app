import { useEffect, useState } from 'react'
import { fade, type Look } from './fade'

/** Goes to another page. The second argument is for what has to change together with it. */
export type GoTo = (path: string, change?: () => void) => void

/** The address of the page, and a way to go to another one. There are few enough to do without a routing library. */
export function usePath(): [path: string, goTo: GoTo] {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const followBackButton = (event: PopStateEvent) => {
      const newPath = window.location.pathname
      const follow = () => setPath(newPath)
      // Some browsers already move the page themselves, for example when it is swiped back.
      if (event.hasUAVisualTransition) {
        follow()
      } else {
        fade(follow, lookOf(path, newPath))
      }
    }
    window.addEventListener('popstate', followBackButton)
    return () => window.removeEventListener('popstate', followBackButton)
  }, [path])

  function goTo(newPath: string, change?: () => void) {
    fade(() => {
      window.history.pushState(null, '', newPath)
      window.scrollTo(0, 0)
      setPath(newPath)
      change?.()
    }, lookOf(path, newPath))
  }

  return [path, goTo]
}

/** The steps of booking follow each other. The detailer’s pages have no order. */
const STEPS = [/^\/$/, /^\/details$/, /^\/booking\//]

function lookOf(from: string, to: string): Look {
  const [before, after] = [from, to].map((path) => STEPS.findIndex((step) => step.test(path)))
  if (before === undefined || after === undefined || before < 0 || after < 0 || before === after) {
    return 'page'
  }
  return after > before ? 'forward' : 'back'
}
