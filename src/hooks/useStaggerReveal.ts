import type { RefObject } from 'react'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from './gsap'

/**
 * Stagger fade-up untuk anak langsung `container` yang punya [data-card].
 * Hanya elemen yang belum pernah dianimasikan yang disentuh, jadi saat
 * filter/pencarian berubah kartu lama tidak berkedip.
 * GSAP menganimasikan pembungkus; Motion menangani hover di elemen dalam.
 */
export function useStaggerReveal(container: RefObject<HTMLElement | null>, key: string, axis: 'x' | 'y' = 'y') {
  useGSAP(
    () => {
      const el = container.current
      if (!el) return
      const targets = Array.from(el.querySelectorAll<HTMLElement>(':scope > [data-card]:not([data-revealed])'))
      if (!targets.length) return
      targets.forEach((t) => t.setAttribute('data-revealed', ''))

      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.set(targets, { autoAlpha: 0, [axis]: 24 })
        ScrollTrigger.batch(targets, {
          start: 'top 92%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { autoAlpha: 1, [axis]: 0, duration: 0.55, ease: 'power3.out', stagger: 0.06, overwrite: true }),
        })
        // Bila context di-revert sebelum kartu terlihat, pastikan tidak tersisa tersembunyi.
        return () => gsap.set(targets, { clearProps: 'opacity,visibility,transform' })
        // Konten di atasnya (skeleton -> kartu) bisa mengubah tinggi halaman.
        ScrollTrigger.refresh()
      })
      return () => mm.revert()
    },
    { dependencies: [key], scope: container },
  )
}
