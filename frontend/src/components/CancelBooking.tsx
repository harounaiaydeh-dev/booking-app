import { useEffect, useRef, useState } from 'react'
import { cancelBooking } from '../api/bookingApi'
import { ApiError } from '../api/http'

/** Asks before cancelling, because a cancelled time can go to someone else at once. */
export function CancelBooking({ token, onChanged }: { token: string; onChanged: () => void }) {
  const [asking, setAsking] = useState<boolean>()
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<string>()
  const question = useRef<HTMLParagraphElement>(null)
  const cancelButton = useRef<HTMLButtonElement>(null)

  // The button that was pressed is gone, so the focus moves to what replaced it.
  useEffect(() => {
    if (asking !== undefined) {
      const next = asking ? question : cancelButton
      next.current?.focus()
    }
  }, [asking])

  async function cancel() {
    setSending(true)
    setProblem(undefined)
    try {
      await cancelBooking(token)
      onChanged()
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // It was cancelled elsewhere or the job has started. Loading it again shows which.
        onChanged()
        setSending(false)
      } else {
        setProblem('We couldn’t cancel your booking. Check your connection and try again.')
        setSending(false)
      }
    }
  }

  if (!asking) {
    return (
      <div className="cancel-booking">
        <p>You can cancel any time before the job starts.</p>
        <button type="button" ref={cancelButton} onClick={() => setAsking(true)}>
          Cancel booking
        </button>
      </div>
    )
  }
  return (
    <div className="cancel-booking">
      <div className="question" role="group" aria-labelledby="cancel-question">
        <h3 id="cancel-question">Cancel this booking?</h3>
        <p tabIndex={-1} ref={question}>
          Someone else will be able to book the time.
        </p>
        {problem && (
          <p className="message" role="alert">
            {problem}
          </p>
        )}
        <div className="answers">
          <button type="button" className="yes" disabled={sending} onClick={cancel}>
            {sending ? 'Cancelling…' : 'Yes, cancel it'}
          </button>
          <button
            type="button"
            disabled={sending}
            onClick={() => {
              setProblem(undefined)
              setAsking(false)
            }}
          >
            Keep booking
          </button>
        </div>
      </div>
    </div>
  )
}
