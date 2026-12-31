import { Fragment, useEffect, useRef } from 'react'

interface PageTitleProps {
  /** A new line in the text is a new line on the page. */
  children: string
  /** What the browser tab says, when that should differ from the heading. */
  tab?: string
  focus?: boolean
}

/** The page’s heading. It takes the focus when it changes, so screen readers announce the new page. */
export function PageTitle({ children, tab, focus = true }: PageTitleProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  const lines = children.split('\n')
  const tabTitle = tab ?? lines.join(' ')

  useEffect(() => {
    document.title = `${tabTitle} | Detail Booking`
    if (focus) {
      heading.current?.focus({ preventScroll: true })
    }
  }, [tabTitle, focus])

  return (
    <h1 ref={heading} tabIndex={-1}>
      {lines.map((line, index) => (
        <Fragment key={line}>
          {index > 0 && (
            <>
              {' '}
              <br />
            </>
          )}
          {line}
        </Fragment>
      ))}
    </h1>
  )
}
