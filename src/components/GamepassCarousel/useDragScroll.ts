import { useEffect, type RefObject } from 'react'

/**
 * Drag-to-scroll dengan mouse di desktop. Sentuhan memakai scroll native
 * (swipe + scroll-snap). Klik setelah drag dibatalkan agar tombol di
 * dalam kartu tidak ikut terpicu.
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let startX = 0
    let startScroll = 0
    let dragging = false
    let moved = false
    let pointerId = -1

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      dragging = true
      moved = false
      startX = e.clientX
      startScroll = el.scrollLeft
      pointerId = e.pointerId
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - startX
      if (!moved && Math.abs(dx) > 6) {
        moved = true
        el.setPointerCapture(pointerId)
        el.style.scrollSnapType = 'none'
        el.style.scrollBehavior = 'auto'
        el.style.cursor = 'grabbing'
      }
      if (moved) el.scrollLeft = startScroll - dx
    }
    const end = () => {
      if (!dragging) return
      dragging = false
      if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId)
      el.style.cursor = ''
      el.style.scrollBehavior = ''
      // Kembalikan snap; browser akan menyesuaikan ke kartu terdekat.
      el.style.scrollSnapType = ''
    }
    const onClickCapture = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
      }
    }

    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
    el.addEventListener('click', onClickCapture, true)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', end)
      el.removeEventListener('pointercancel', end)
      el.removeEventListener('click', onClickCapture, true)
    }
  }, [ref])
}
