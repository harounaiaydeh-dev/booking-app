import type { Saving } from '../useSaving'

export function SaveResult({ saving }: { saving: Saving }) {
  return (
    <span className="save-result" role="status">
      {saving.state === 'saved' && '✓ Saved'}
      {saving.state === 'failed' && <span className="message">{saving.message}</span>}
    </span>
  )
}
