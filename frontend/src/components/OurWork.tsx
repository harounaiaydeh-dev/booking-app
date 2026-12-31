import { WORK } from '../car/pictures'
import { DragToClean } from './DragToClean'

export function OurWork() {
  return (
    <section className="our-work" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="intro">
        <h2 id="work-title">
          Our <br />
          work
        </h2>
        <p>An example car, before and after. Drag any picture to compare.</p>
      </div>
      {WORK.map(({ name, what, car, start }) => (
        <figure key={name}>
          <DragToClean car={car} what={what} start={start} />
          <figcaption>{name}</figcaption>
        </figure>
      ))}
    </section>
  )
}
