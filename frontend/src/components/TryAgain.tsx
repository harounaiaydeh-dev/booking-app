export function TryAgain({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div className="notice" role="alert">
      <b>We couldn’t load {what}.</b> Check your connection.{' '}
      <button type="button" className="text-button" onClick={onRetry}>
        Try again
      </button>
    </div>
  )
}
