import { useEffect, useState } from 'react'

/** The address of the page, and a way to go to another one. There are few enough to do without a routing library. */
export function usePath(): [path: string, goTo: (path: string) => void] {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const followBackButton = () => setPath(window.location.pathname)
    window.addEventListener('popstate', followBackButton)
    return () => window.removeEventListener('popstate', followBackButton)
  }, [])

  function goTo(newPath: string) {
    window.history.pushState(null, '', newPath)
    window.scrollTo(0, 0)
    setPath(newPath)
  }

  return [path, goTo]
}
