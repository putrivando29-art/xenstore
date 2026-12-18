import { Search } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { MobileSearchOverlay } from '../Search/MobileSearchOverlay'
import { SearchInput } from '../Search/SearchInput'
import { CartButton } from './CartButton'
import { Logo } from './Logo'

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileSearch, setMobileSearch] = useState(false)
  const closeMobileSearch = useCallback(() => setMobileSearch(false), [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled ? 'border-line bg-charcoal shadow-[0_8px_24px_-12px_rgb(0_0_0/0.6)]' : 'border-transparent bg-carbon'
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center gap-3 px-4 transition-[height] duration-300 sm:px-6 lg:px-8 ${
            scrolled ? 'h-16' : 'h-16 md:h-[72px]'
          }`}
        >
          <Logo withSeller />
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <SearchInput
              className="hidden w-[260px] md:flex lg:w-[340px]"
              onSubmit={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
            />
            <button
              type="button"
              onClick={() => setMobileSearch(true)}
              className="grid size-11 place-items-center rounded-ctl border border-line bg-charcoal text-ink hover:bg-hover md:hidden"
              aria-label="Cari produk"
            >
              <Search className="size-5" />
            </button>
            <CartButton />
          </div>
        </div>
      </header>
      <MobileSearchOverlay open={mobileSearch} onClose={closeMobileSearch} />
    </>
  )
}
