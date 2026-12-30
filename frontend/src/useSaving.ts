import { useState } from 'react'
import { ApiError } from './api/http'

type Saving = { state: 'idle' | 'saving' | 'saved' } | { state: 'failed'; message: string }

/** Follows one save, so every form reports progress and problems in the same way. */
export function useSaving() {
  const [saving, setSaving] = useState<Saving>({ state: 'idle' })

  async function save(send: () => Promise<void>) {
    setSaving({ state: 'saving' })
    try {
      await send()
      setSaving({ state: 'saved' })
    } catch (error) {
      setSaving({
        state: 'failed',
        message:
          error instanceof ApiError ? error.message : 'We couldn’t save that. Check your connection and try again.',
      })
    }
  }

  return { saving, save, reset: () => setSaving({ state: 'idle' }) }
}

export type { Saving }
