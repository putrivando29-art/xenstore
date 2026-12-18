import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Product } from '../../data/types'
import { useStaggerReveal } from '../../hooks/useStaggerReveal'
import { GamepassCard } from '../ProductCard/ProductCard'
import { ProductCardSkeleton } from '../Skeleton/Skeleton'
import { useDragScroll } from './useDragScroll'

type Props = { products: Product[]; loading: boolean }

const CARD_W = 'w-[160px] sm:w-[180px] lg:w-[205px]'

export function GamepassCarousel({ products, loading }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: true })

  useDragScroll(track)
  useStaggerReveal(track, products.map((p) => p.id).join(',') + String(loading), 'x')

  const updateEdges = useCallback(() => {
    const el = track.current
    if (!el) return
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }, [])

  useEffect(() => {
    const el = track.current
    if (!el) return
    updateEdges()
    el.addEventListener('scroll', updateEdges, { passive: true })
    const ro = new ResizeObserver(updateEdges)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', updateEdges)
      ro.disconnect()
    }
  }, [updateEdges, products.length, loading])

  const scrollByCards = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('[data-card]')
    const step = card ? card.offsetWidth + 12 : 200
    const visible = Math.max(1, Math.floor(el.clientWidth / step) - 1)
    el.scrollBy({ left: dir * step * visible, behavior: 'smooth' })
  }

  const canScroll = !(edge.start && edge.end)

  return (
    <div className="relative">
      <div
        ref={track}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth px-4 pb-2 pt-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:cursor-grab lg:px-0 [scroll-padding-inline:16px] sm:[scroll-padding-inline:24px] lg:[scroll-padding-inline:0px]"
        role="region"
        aria-roledescription="carousel"
        aria-label="Daftar gamepass"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') scrollByCards(1)
          if (e.key === 'ArrowLeft') scrollByCards(-1)
        }}
      >
        {loading
          ? Array.from({ length: 6 }, (_, i) => (
              <div key={i} className={`${CARD_W} shrink-0 snap-start`}>
                <ProductCardSkeleton variant="gamepass" />
              </div>
            ))
          : products.map((p) => (
              <div key={p.id} data-card className={`${CARD_W} shrink-0 snap-start`}>
                <GamepassCard product={p} />
              </div>
            ))}
      </div>

      {canScroll && (
        <div className="mt-4 flex items-center justify-end gap-2">
          <NavButton label="Gamepass sebelumnya" disabled={edge.start} onClick={() => scrollByCards(-1)}>
            <ChevronLeft className="size-5" />
          </NavButton>
          <NavButton label="Gamepass berikutnya" disabled={edge.end} onClick={() => scrollByCards(1)}>
            <ChevronRight className="size-5" />
          </NavButton>
        </div>
      )}
    </div>
  )
}

function NavButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.9 }}
      className="grid size-11 place-items-center rounded-ctl border border-line bg-charcoal text-ink transition-colors hover:border-lime hover:text-lime disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-line disabled:hover:text-ink"
    >
      {children}
    </motion.button>
  )
}
