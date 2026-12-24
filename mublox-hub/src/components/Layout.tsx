import { Search } from 'lucide-react'
import { useEffect } from 'react'
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useSettings } from '../lib/settings'
import { Logo } from './ui'

export function PublicLayout() {
  const { brand_name, discord_url } = useSettings()
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const q = params.get('q') ?? ''

  useEffect(() => {
    if (pathname === '/') document.title = brand_name
  }, [pathname, brand_name])

  const search = (value: string) => {
    const next = new URLSearchParams(pathname === '/' ? params : undefined)
    if (value) next.set('q', value)
    else next.delete('q')
    navigate({ pathname: '/', search: next.toString(), hash: pathname === '/' ? '' : '#katalog' }, { replace: pathname === '/' })
    if (pathname === '/' && value && !q) document.getElementById('katalog')?.scrollIntoView()
  }

  const nav = 'rounded-lg px-1.5 py-2 sm:px-3 font-display text-xs sm:text-sm font-semibold uppercase tracking-wide text-muted hover:text-lime'

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-canvas-2">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <Logo />
          <nav className="ml-auto flex md:order-3 md:ml-0" aria-label="Navigasi utama">
            <Link to="/?type=script#katalog" className={nav}>Scripts</Link>
            <Link to="/?type=executor#katalog" className={nav}>Executors</Link>
          </nav>
          <label className="relative order-last w-full md:order-none md:ml-auto md:w-80">
            <span className="sr-only">Cari judul, game, platform, atau tag</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input type="search" value={q} onChange={(e) => search(e.target.value)} placeholder="Cari judul, game, platform, tag" className="input pl-9" />
          </label>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} {brand_name}. Tidak berafiliasi dengan Roblox Corporation.</p>
          {discord_url && (
            <a href={discord_url} target="_blank" rel="noopener noreferrer" className="hover:text-lime">Discord</a>
          )}
        </div>
      </footer>
    </>
  )
}
