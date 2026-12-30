import type { Stats } from '../api/detailerApi'
import { month, price } from '../format'

/** One bar for each month. Pointing at a bar shows its value, and the table below has all of them. */
export function RevenueChart({ revenue }: { revenue: Stats['revenue'] }) {
  const lines = gridLines(Math.max(...revenue.map(({ cents }) => cents)))
  const top = lines.at(-1) ?? 1

  return (
    <>
      <div className="chart">
        {lines.map((cents) => (
          <div key={cents} className="grid-line" style={{ bottom: `${(cents / top) * 100}%` }}>
            <span>{price(cents)}</span>
          </div>
        ))}
        <ul className="bars">
          {revenue.map((bar) => (
            <li key={bar.month} tabIndex={0} aria-label={`${month(bar.month)}: ${price(bar.cents)}`}>
              <i style={{ height: `${(bar.cents / top) * 100}%` }} />
              <span className="tooltip" style={{ bottom: `calc(${(bar.cents / top) * 100}% + 8px)` }}>
                {month(bar.month, 'short')}: {price(bar.cents)}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="months" aria-hidden="true">
        {revenue.map((bar) => (
          <span key={bar.month}>{month(bar.month, 'short')}</span>
        ))}
      </div>
      <details>
        <summary>Show as a table</summary>
        <table>
          <tbody>
            {revenue.map((bar) => (
              <tr key={bar.month}>
                <th scope="row">
                  {month(bar.month)} {bar.month.slice(0, 4)}
                </th>
                <td>{price(bar.cents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}

/** Round amounts from zero up to the first one that is at least the highest bar, in two to five steps. */
function gridLines(highestCents: number): number[] {
  const wanted = Math.max(highestCents, 100) / 5
  const power = 10 ** Math.floor(Math.log10(wanted))
  const step = [1, 2, 5, 10].map((factor) => factor * power).find((size) => size >= wanted) ?? wanted
  const count = Math.ceil(highestCents / step)
  return Array.from({ length: Math.max(count, 1) + 1 }, (_, line) => line * step)
}
