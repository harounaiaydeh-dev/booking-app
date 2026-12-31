import { flushSync } from 'react-dom'
import './fade.css'

/**
 * How it looks, which “fade.css” describes:
 * - “page” fades everything.
 * - “part” fades only what has changed. The browser ignores clicks on what it fades, so the rest can still be used.
 * - “forward” and “back” wipe the next page in, the way the dirt comes off the car.
 */
export type Look = 'page' | 'part' | 'forward' | 'back'

/**
 * Fades from what is on the screen to what the update shows. A new fade ends the one before it, so quick clicks never
 * have to wait. Browsers without this feature show the update at once, and so do people who asked for less motion.
 */
export function fade(update: () => void, look: Look = 'page') {
  if (!('startViewTransition' in document) || prefersLessMotion()) {
    update()
    return
  }
  document.documentElement.dataset.fade = look
  const { ready } = document.startViewTransition(() => flushSync(update))
  // It fails when the next one cuts it short, and that is fine.
  ready.catch(() => {})
}

export function prefersLessMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
