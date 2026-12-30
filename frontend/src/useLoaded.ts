import { useCallback, useEffect, useState } from 'react'

type Loaded<T> = { state: 'loading' } | { state: 'failed'; error: unknown } | { state: 'ready'; value: T }

/**
 * Loads something from the API, and again whenever the key changes. An answer for an old key is ignored, so a slow
 * response can never replace a newer one.
 */
export function useLoaded<T>(
  key: string,
  load: (signal: AbortSignal) => Promise<T>,
): Loaded<T> & { reload: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState<{ request: string; result: Loaded<T> }>()
  const request = `${key}#${attempt}`

  useEffect(() => {
    const abort = new AbortController()
    load(abort.signal).then(
      (value) => !abort.signal.aborted && setAnswer({ request, result: { state: 'ready', value } }),
      (error: unknown) => !abort.signal.aborted && setAnswer({ request, result: { state: 'failed', error } }),
    )
    return () => abort.abort()
    // The key stands for everything the load function uses.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request])

  const reload = useCallback(() => setAttempt((count) => count + 1), [])
  const current: Loaded<T> = answer?.request === request ? answer.result : { state: 'loading' }
  return { ...current, reload }
}
