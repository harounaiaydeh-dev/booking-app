export function TryAgain({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div className="try-again" role="alert">
      <p>
        <b>We couldn’t load {what}.</b> Check your connection.
      </p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  )
}
