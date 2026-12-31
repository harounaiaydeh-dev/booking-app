import { createContext, useEffect, useState } from 'react'
import { fade, type Look } from './fade'

/** Goes to another page, or to a part of one, such as “/#work”. The second argument is for what has to change together with it. */
export type GoTo = (to: string, change?: () => void) => void

/** Lets a link anywhere on the page use it. */
export const GoToContext = createContext<GoTo>(() => {})

/** The address of the page, and a way to go to another one. There are few enough to do without a routing library. */
export function usePath(): [path: string, goTo: GoTo] {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const followBackButton = (event: PopStateEvent) => {
      const newPath = window.location.pathname
      // Only another part of the same page. The browser scrolls there itself.
      if (newPath === path) {
        return
      }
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

  function goTo(to: string, change?: () => void) {
    const newPath = new URL(to, window.location.href).pathname
    fade(() => {
      window.history.pushState(null, '', to)
      window.scrollTo({ top: 0, behavior: 'instant' })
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
