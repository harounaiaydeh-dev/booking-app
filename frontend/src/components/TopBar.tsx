import { Link } from './Link'
import './TopBar.css'

/** The same on every customer page, so they feel like one site. */
export function TopBar() {
  return (
    <header className="top-bar">
      <HomeLink />
      <MainMenu />
      <Link to="/#book" className="book-link">
        Book a time
      </Link>
    </header>
  )
}

export function HomeLink() {
  return (
    <Link to="/" className="brand">
      Detail Booking
    </Link>
  )
}

/** The parts of the main page. */
export function MainMenu() {
  return (
    <nav className="main-menu" aria-label="Main">
      <Link to="/#work">Our work</Link>
      <Link to="/#book">Services</Link>
      <Link to="/#questions">Questions</Link>
    </nav>
  )
}
