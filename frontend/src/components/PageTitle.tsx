import { useEffect, useRef } from 'react'

/** The page’s heading. It takes the focus when it changes, so screen readers announce the new page. */
export function PageTitle({ children, focus = true }: { children: string; focus?: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = `${children} | Detail Booking`
    if (focus) {
      heading.current?.focus()
    }
  }, [children, focus])

  return (
    <h1 ref={heading} tabIndex={-1}>
      {children}
    </h1>
  )
}
