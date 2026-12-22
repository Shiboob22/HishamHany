import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * `sizes` for a photo that fills the screen. A wide photo on a tall screen is
 * rendered wider than the viewport, so it is requested by height; phones ask
 * for about half, which their 3x screens turn into a sharp enough 1.6x.
 */
export function fillSizes(w: number, h: number): string {
  const vh = (100 * w) / h
  return `(max-width: 767px) ${Math.round(vh * 0.55)}vh, (max-aspect-ratio: ${w}/${h}) ${Math.round(vh)}vh, 100vw`
}
