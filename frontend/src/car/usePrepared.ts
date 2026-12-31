import { useEffect } from 'react'
import type { Picture } from './pictures'

/** Downloads the pictures of the page that probably comes next, so they are there when it fades in. */
export function usePrepared(pictures: Picture[]) {
  useEffect(() => {
    for (const { file, narrow } of pictures) {
      const image = new Image()
      image.fetchPriority = 'low'
      image.src = narrow && window.matchMedia(`(max-width: ${narrow.until}px)`).matches ? narrow.file : file
    }
  }, [pictures])
}
