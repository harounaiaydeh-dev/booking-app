import { useState, type FormEvent } from 'react'
import { logIn } from '../api/detailerApi'
import { ApiError } from '../api/http'
import { Photo } from '../car/Photo'
import { SIDE_AT_NIGHT, SIDE_CLEAN } from '../car/pictures'
import { Brand } from '../components/Brand'
import { PageTitle } from '../components/PageTitle'
import './LoginPage.css'

/** How long the lights take to come on after logging in. */
const LIGHTS_ON = 1100

export function LoginPage({ onLoggedIn }: { onLoggedIn: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [sending, setSending] = useState(false)
  const [lit, setLit] = useState(false)
  const [problem, setProblem] = useState<string>()

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSending(true)
    setProblem(undefined)
    try {
      await logIn(email, password)
      setLit(true)
      const inAHurry = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      setTimeout(onLoggedIn, inAHurry ? 0 : LIGHTS_ON)
    } catch (error) {
      const refused = error instanceof ApiError && error.status === 401
      setProblem(
        refused
          ? 'That email and password don’t match. Please try again.'
          : 'We couldn’t log you in. Check your connection and try again.',
      )
      setSending(false)
    }
  }

  return (
    <main className={lit ? 'login-page lit' : 'login-page'}>
      <form onSubmit={submit}>
        <Brand />
        <PageTitle focus={false}>Log in</PageTitle>
        <p className="lead">For the detailer. Customers don’t need an account.</p>
        {problem && (
          <p className="message" role="alert">
            {problem}
          </p>
        )}
        <label>
          Email
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <button disabled={sending}>Log in</button>
      </form>
      <div className="garage">
        <p className="sign" aria-hidden="true">
          Detail
          <br />
          Booking
        </p>
        <Photo picture={SIDE_AT_NIGHT} className="night" alt="The Audi in the dark with its headlights on" />
        <Photo picture={SIDE_CLEAN} className="day" />
      </div>
    </main>
  )
}
