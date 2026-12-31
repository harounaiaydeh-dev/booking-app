import bookedPhone from './pictures/booked-phone-clean.webp'
import bookedWide from './pictures/booked-wide-clean.webp'
import detailsWideClean from './pictures/details-wide-clean.webp'
import detailsWideDirty from './pictures/details-wide-dirty.webp'
import frontClean from './pictures/front-clean.webp'
import frontDirty from './pictures/front-dirty.webp'
import heroPhoneClean from './pictures/hero-phone-clean.webp'
import heroPhoneDirty from './pictures/hero-phone-dirty.webp'
import heroWideClean from './pictures/hero-wide-clean.webp'
import heroWideDirty from './pictures/hero-wide-dirty.webp'
import plateDirty from './pictures/plate-dirty.webp'
import plateWideDirty from './pictures/plate-wide-dirty.webp'
import sideClean from './pictures/side-clean.webp'
import sideDirty from './pictures/side-dirty.webp'
import sideNight from './pictures/side-night.webp'
import stripClean from './pictures/strip-clean.webp'
import stripDirty from './pictures/strip-dirty.webp'
import wheelClean from './pictures/wheel-clean.webp'
import wheelDirty from './pictures/wheel-dirty.webp'
import wideClean from './pictures/wide-clean.webp'
import wideDirty from './pictures/wide-dirty.webp'

/** One picture, and another crop of it for screens that are up to “until” pixels wide. */
export interface Picture {
  file: string
  narrow?: { file: string; until: number }
}

/** The same car from the same place, before and after. */
export interface CarPair {
  clean: Picture
  dirty: Picture
}

export const HERO: CarPair = {
  clean: { file: heroWideClean, narrow: { file: heroPhoneClean, until: 800 } },
  dirty: { file: heroWideDirty, narrow: { file: heroPhoneDirty, until: 800 } },
}

export const DETAILS: CarPair = {
  clean: { file: detailsWideClean, narrow: { file: stripClean, until: 800 } },
  dirty: { file: detailsWideDirty, narrow: { file: stripDirty, until: 800 } },
}

export const STRIP: CarPair = { clean: { file: stripClean }, dirty: { file: stripDirty } }

export const WIDE: CarPair = {
  clean: { file: wideClean, narrow: { file: sideClean, until: 1000 } },
  dirty: { file: wideDirty, narrow: { file: sideDirty, until: 1000 } },
}

export const SIDE_CLEAN: Picture = { file: sideClean }
export const SIDE_DIRTY: Picture = { file: sideDirty }
export const SIDE_AT_NIGHT: Picture = { file: sideNight }
export const BOOKED: Picture = { file: bookedWide, narrow: { file: bookedPhone, until: 1000 } }
export const MUDDY_PLATE: Picture = { file: plateWideDirty, narrow: { file: plateDirty, until: 1000 } }

export const CLOSE_UPS = [
  { file: wheelDirty, label: 'Before' },
  { file: wheelClean, label: 'After' },
  { file: frontDirty, label: 'Before' },
  { file: frontClean, label: 'After' },
]
