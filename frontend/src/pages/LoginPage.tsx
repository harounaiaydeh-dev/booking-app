import { useState, type FormEvent } from 'react'
import { logIn } from '../api/detailerApi'
import { ApiError } from '../api/http'
import { PageTitle } from '../components/PageTitle'

export function LoginPage({ onLoggedIn }: { onLoggedIn: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<string>()

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSending(true)
    setProblem(undefined)
    try {
      await logIn(email, password)
      onLoggedIn()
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
    <form className="login" onSubmit={submit}>
      <PageTitle focus={false}>Log in</PageTitle>
      <p className="lead">For the detailer. Customers don’t need an account.</p>
      {problem && (
        <p className="notice" role="alert">
          {problem}
        </p>
      )}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      <button type="submit" className="main-button" disabled={sending}>
        Log in
      </button>
    </form>
  )
}
