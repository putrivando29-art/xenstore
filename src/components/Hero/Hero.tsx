import { ArrowDown } from 'lucide-react'
import { motion } from 'motion/react'
import { useRef } from 'react'
import { storeConfig } from '../../config/storeConfig'
import { gsap, MOTION_OK, useGSAP } from '../../hooks/gsap'
import { useCatalog } from '../../hooks/useCatalog'

// Art yang ditampilkan di hero; diambil dari katalog bila ada.
const FEATURED = ['apl-gp-frost-lioness', 'apl-gp-frost-overlord', 'apl-gp-frost-devil']

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const { games, products } = useCatalog((s) => s.catalog)
  const featured = FEATURED.map((id) => products.find((p) => p.id === id)).filter((p) => p !== undefined)
  const gpCount = products.filter((p) => p.type === 'gamepass').length
  const itemCount = products.filter((p) => p.type === 'item').length

  // Intro sekali saat halaman dibuka.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from('[data-hero-in]', { autoAlpha: 0, y: 28, duration: 0.8, ease: 'power3.out', stagger: 0.08, delay: 0.05 })
      })
    },
    { scope: root },
  )

  // Parallax: tiap lapisan bergerak dengan kecepatan berbeda saat hero discroll keluar.
  // Dijalankan ulang ketika art produk selesai dimuat.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((el) => {
          gsap.to(el, {
            yPercent: Number(el.dataset.speed),
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
          })
        })
      })
    },
    { scope: root, dependencies: [featured.length], revertOnUpdate: true },
  )

  return (
    <section ref={root} id="top" className="relative overflow-hidden border-b border-line" aria-labelledby="hero-title">
      {/* Dekorasi: persegi miring, merujuk bentuk blok Roblox. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div data-speed="-30" className="absolute -right-24 top-10 size-[420px] rotate-[14deg] rounded-[44px] border border-line max-md:-right-40 max-md:-top-24 max-md:size-[260px]" />
        <div data-speed="-55" className="absolute right-[30%] top-[62%] size-16 rotate-[14deg] rounded-xl border border-lime/40 max-md:hidden" />
        <div data-speed="20" className="absolute -left-10 bottom-[-60px] size-40 rotate-[14deg] rounded-3xl bg-charcoal" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 md:grid-cols-[1.1fr_1fr] lg:px-8 lg:py-20">
        <div>
          <h1
            id="hero-title"
            data-hero-in
            className="max-w-[14ch] font-display text-[40px] font-bold leading-[0.98] tracking-[-0.01em] text-ink sm:text-6xl lg:text-[68px]"
          >
            Your Roblox Items, <span className="text-lime">Your Collection.</span>
          </h1>
          <p data-hero-in className="mt-5 max-w-[46ch] text-base leading-relaxed text-muted sm:text-lg">
            Discover exclusive gamepasses and rare items at {storeConfig.storeName}.
          </p>
          <div data-hero-in className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <motion.a
              href="#catalog"
              whileTap={{ scale: 0.96 }}
              className="inline-flex h-12 items-center gap-2 rounded-ctl bg-lime px-6 font-display text-[15px] font-bold uppercase tracking-[0.03em] text-carbon transition-colors hover:bg-[#b4ef4f] active:bg-lime-press"
            >
              Explore Products
              <ArrowDown className="size-4" strokeWidth={2.75} aria-hidden="true" />
            </motion.a>
            {products.length > 0 && (
              <dl className="flex gap-5 text-sm">
                <div>
                  <dt className="text-muted">Gamepass</dt>
                  <dd className="font-display text-lg font-semibold tabular-nums text-ink">{gpCount}</dd>
                </div>
                <div>
                  <dt className="text-muted">Item</dt>
                  <dd className="font-display text-lg font-semibold tabular-nums text-ink">{itemCount}</dd>
                </div>
                <div>
                  <dt className="text-muted">Game</dt>
                  <dd className="font-display text-lg font-semibold tabular-nums text-ink">{games.length}</dd>
                </div>
              </dl>
            )}
          </div>
        </div>

        <div aria-hidden="true" className="relative hidden h-[360px] md:block lg:h-[400px]">
          {featured.map((p, i) => (
            <div
              key={p.id}
              data-speed={[-12, -24, -6][i]}
              className={`absolute w-[44%] max-w-[190px] ${
                ['left-[2%] top-[14%] -rotate-[8deg]', 'left-[30%] top-0 z-10 rotate-[2deg]', 'left-[58%] top-[20%] rotate-[10deg]'][i]
              }`}
            >
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-card border border-line bg-charcoal p-2"
              >
                <img src={p.image} alt="" className="aspect-[4/5] w-full rounded-[10px] bg-sunken object-contain" />
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
