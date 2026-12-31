// First, so that each page’s own styles can change the shared ones.
import './DetailerPages.css'
import { useEffect, useState, type MouseEvent } from 'react'
import { isLoggedIn, LOGGED_OUT, logOut } from '../api/detailerApi'
import { Brand } from '../components/Brand'
import { TryAgain } from '../components/TryAgain'
import { useLoaded } from '../useLoaded'
import type { GoTo } from '../usePath'
import { DashboardPage } from './DashboardPage'
import { LoginPage } from './LoginPage'
import { SchedulePage } from './SchedulePage'
import { SettingsPage } from './SettingsPage'

interface DetailerPagesProps {
  path: string
  goTo: GoTo
}

const TABS = [
  { path: '/detailer', label: 'Schedule', page: SchedulePage },
  { path: '/detailer/services', label: 'Services and hours', page: SettingsPage },
  { path: '/detailer/dashboard', label: 'Dashboard', page: DashboardPage },
]

/** Shows the login first. The backend checks the login again on every request, so hiding a page is not the protection. */
export function DetailerPages({ path, goTo }: DetailerPagesProps) {
  const session = useLoaded('session', isLoggedIn)
  const { reload } = session

  useEffect(() => {
    window.addEventListener(LOGGED_OUT, reload)
    return () => window.removeEventListener(LOGGED_OUT, reload)
  }, [reload])

  if (session.state === 'ready') {
    return session.value ? (
      <LoggedIn path={path} goTo={goTo} onLoggedOut={reload} />
    ) : (
      <LoginPage onLoggedIn={reload} />
    )
  }
  return (
    <main className="opening">
      <Brand />
      {session.state === 'loading' ? <p className="loading">Loading…</p> : <TryAgain what="this page" onRetry={reload} />}
    </main>
  )
}

function LoggedIn({ path, goTo, onLoggedOut }: DetailerPagesProps & { onLoggedOut: () => void }) {
  const [logOutFailed, setLogOutFailed] = useState(false)
  const current = TABS.find((tab) => tab.path === path) ?? TABS[0]
  const Page = current?.page ?? SchedulePage

  function open(event: MouseEvent, tabPath: string) {
    // Leaves “open in a new tab” to the browser.
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault()
      goTo(tabPath)
    }
  }

  async function leave() {
    setLogOutFailed(false)
    try {
      await logOut()
      onLoggedOut()
    } catch {
      setLogOutFailed(true)
    }
  }

  return (
    <>
      <div className="detailer-header">
        <Brand />
        <div className="menu">
          <nav aria-label="Pages">
            {TABS.map((tab) => (
              <a
                key={tab.path}
                href={tab.path}
                aria-current={tab === current ? 'page' : undefined}
                onClick={(event) => open(event, tab.path)}
              >
                {tab.label}
              </a>
            ))}
          </nav>
          <button type="button" onClick={leave}>
            Log out
          </button>
        </div>
        {logOutFailed && (
          <p className="message light" role="alert">
            <b>You’re still logged in.</b> Check your connection and log out again.
          </p>
        )}
      </div>
      <Page />
    </>
  )
}
