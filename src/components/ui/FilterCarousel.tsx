import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

export function FilterCarousel({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const centerActive = () => {
      const target = containerRef.current?.querySelector('.order-status-filters')
      const active = target?.querySelector<HTMLElement>('[aria-selected="true"], [aria-pressed="true"]')
      if (active) {
        active.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })
      }
    }
    centerActive()
    const target = containerRef.current?.querySelector('.order-status-filters')
    const observer = typeof ResizeObserver !== 'undefined' && target ? new ResizeObserver(centerActive) : null
    if (observer && target) observer.observe(target)
    window.addEventListener('resize', centerActive)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', centerActive)
    }
  })

  const scrollBy = (offset: number) => {
    const target = containerRef.current?.querySelector('.order-status-filters')
    if (target) {
      target.scrollBy({ left: offset, behavior: 'smooth' })
    }
  }

  return (
    <div ref={containerRef} className="flex items-center gap-2 min-w-0 mb-3 md:mb-0">
      <button data-action="neutral"
        type="button"
        aria-label="Geser filter ke kiri"
        onClick={() => scrollBy(-160)}
        className="carousel-arrow md:hidden flex-none grid place-items-center w-9 h-9 rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50"
      >
        <ChevronLeft size={16} />
      </button>
      <div className="min-w-0 flex-1">{children}</div>
      <button data-action="neutral"
        type="button"
        aria-label="Geser filter ke kanan"
        onClick={() => scrollBy(160)}
        className="carousel-arrow md:hidden flex-none grid place-items-center w-9 h-9 rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  )
}
