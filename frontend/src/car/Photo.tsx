import type { Picture } from './pictures'

/** Shows the crop that suits the screen. The browser downloads only that one. */
export function Photo({ picture, alt = '', className }: { picture: Picture; alt?: string; className?: string }) {
  const { file, narrow } = picture
  return (
    <picture className={className}>
      {narrow && <source media={`(max-width: ${narrow.until}px)`} srcSet={narrow.file} />}
      <img src={file} alt={alt} draggable={false} />
    </picture>
  )
}
