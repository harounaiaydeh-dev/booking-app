import { useCallback, useEffect, useState } from 'react'
import { fade, type Look } from './fade'

type Answer<T> = { state: 'failed'; error: unknown } | { state: 'ready'; value: T }

type Loaded<T> =
  | { state: 'loading' }
  | { state: 'failed'; error: unknown }
  /** While it is refreshing, the value is still the one from before. */
  | { state: 'ready'; value: T; refreshing: boolean }

/**
 * Loads something from the API, and again whenever the key changes. An answer for an old key is ignored, so a slow
 * response can never replace a newer one. The value from before stays until the new one is there, so the page never
 * goes empty in between.
 */
export function useLoaded<T>(
  key: string,
  load: (signal: AbortSignal) => Promise<T>,
  /** How the page changes when “reload” brings something new. */
  reloadLook: Look = 'page',
): Loaded<T> & { reload: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState<{ key: string; request: string; result: Answer<T> }>()
  const request = `${key}#${attempt}`

  useEffect(() => {
    const abort = new AbortController()
    function finish(result: Answer<T>) {
      if (abort.signal.aborted) {
        return
      }
      const show = () => setAnswer({ key, request, result })
      if (answer) {
        // Another key is another day, for example, which changes only a part of the page.
        fade(show, answer.key === key ? reloadLook : 'part')
      } else {
        show()
      }
    }
    load(abort.signal).then(
      (value) => finish({ state: 'ready', value }),
      (error: unknown) => finish({ state: 'failed', error }),
    )
    return () => abort.abort()
    // The key stands for everything the load function uses.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request])

  const reload = useCallback(() => setAttempt((count) => count + 1), [])
  return { ...currentOf(answer?.result, answer?.request !== request), reload }
}

function currentOf<T>(result: Answer<T> | undefined, refreshing: boolean): Loaded<T> {
  if (result?.state === 'ready') {
    return { ...result, refreshing }
  }
  return result && !refreshing ? result : { state: 'loading' }
}
