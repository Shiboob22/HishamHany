'use client'

import { useEffect, useRef } from 'react'

/**
 * The bar at the foot of the home page: the credit line of the plate in view
 * (read from [data-plate] elements) and a link to the index. A solid bar, so no
 * type ever sits over a photograph. Sticky inside <main>, so it ends where the
 * page ends and never covers the footer.
 */
export default function PlateCredit({ count }: { count: number }) {
  const creditRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const plates = document.querySelectorAll<HTMLElement>('[data-plate]')
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && creditRef.current) creditRef.current.textContent = (e.target as HTMLElement).dataset.credit ?? ''
        }
      },
      // A thin band across the middle of the viewport: whichever plate crosses it is "in view".
      { rootMargin: '-48% 0px -48% 0px' },
    )
    plates.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <div
      className="plate-credit sticky bottom-0 flex h-10 items-center justify-between gap-6 border-t border-line bg-bg px-6 md:px-20 font-sans text-label-sm uppercase"
      style={{ zIndex: 'var(--z-progress)' }}
    >
      <span aria-hidden="true" ref={creditRef} className="truncate text-muted" />
      <a href="#index" className="link-underline shrink-0 text-fg">
        Index ({count})
      </a>
    </div>
  )
}
