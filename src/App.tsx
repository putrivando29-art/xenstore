import { MotionConfig } from 'motion/react'
import { useEffect } from 'react'
import { CartDrawer } from './components/CartDrawer/CartDrawer'
import { Catalog } from './components/Catalog'
import { Contact } from './components/Contact/Contact'
import { Footer } from './components/Footer/Footer'
import { Header } from './components/Header/Header'
import { Hero } from './components/Hero/Hero'
import { Toaster } from './components/Toast/Toaster'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from './hooks/gsap'
import { useCatalog } from './hooks/useCatalog'
import { useCartStore } from './store/cartStore'

export default function App() {
  const load = useCatalog((s) => s.load)
  const status = useCatalog((s) => s.status)

  useEffect(() => {
    void load()
  }, [load])

  // Sinkronkan keranjang antar-tab.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'xenstore-cart') void useCartStore.persist.rehydrate()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  // Reveal fade-up untuk blok [data-reveal]. Setiap elemen hanya dianimasikan
  // sekali (ditandai data-revealed) agar render ulang tidak mengunci opacity 0.
  useGSAP(
    () => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]:not([data-revealed])')
      targets.forEach((el) => el.setAttribute('data-revealed', ''))
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        targets.forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 24 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.7,
              ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            },
          )
        })
      })
      ScrollTrigger.refresh()
    },
    { dependencies: [status] },
  )

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#catalog"
        className="sr-only z-[80] rounded-ctl bg-lime px-4 py-2 font-semibold text-carbon focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Langsung ke katalog
      </a>
      <Header />
      <main>
        <Hero />
        <Catalog />
        <Contact />
      </main>
      <Footer />
      <CartDrawer />
      <Toaster />
    </MotionConfig>
  )
}
