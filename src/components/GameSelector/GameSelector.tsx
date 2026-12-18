import { Check } from 'lucide-react'
import { motion } from 'motion/react'
import { useCatalog } from '../../hooks/useCatalog'
import { useUIStore } from '../../store/uiStore'
import { SkeletonBlock } from '../Skeleton/Skeleton'

export function GameSelector() {
  const status = useCatalog((s) => s.status)
  const { games, products } = useCatalog((s) => s.catalog)
  const selected = useUIStore((s) => s.selectedGameId)
  const selectGame = useUIStore((s) => s.selectGame)
  const query = useUIStore((s) => s.query.trim())

  return (
    <div data-reveal>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="font-display text-sm font-semibold uppercase tracking-[0.04em] text-muted">Pilih game</h2>
        {query && <p className="text-xs text-muted">Pencarian mencakup semua game</p>}
      </div>
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0" role="radiogroup" aria-label="Game">
        {status === 'loading' && <SkeletonBlock className="h-[68px] w-[260px] shrink-0 rounded-card" />}
        {games.map((g) => {
          const active = g.id === selected && !query
          const count = products.filter((p) => p.gameId === g.id).length
          return (
            <motion.button
              key={g.id}
              type="button"
              role="radio"
              aria-checked={g.id === selected}
              onClick={() => {
                selectGame(g.id)
                if (query) useUIStore.getState().setQuery('')
              }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className={`relative flex shrink-0 items-center gap-3 rounded-card border p-2 pr-4 text-left transition-colors ${
                active ? 'border-lime bg-hover' : 'border-line bg-charcoal hover:border-muted/60'
              }`}
            >
              <img src={g.image} alt="" className="size-[52px] rounded-[10px] bg-sunken object-cover" />
              <span className="flex flex-col">
                <span className="font-display text-[15px] font-semibold leading-tight text-ink">{g.name}</span>
                <span className="mt-0.5 text-xs text-muted">{count} produk</span>
              </span>
              <span
                className={`ml-2 grid size-5 place-items-center rounded-full border transition-colors ${
                  active ? 'border-lime bg-lime text-carbon' : 'border-line text-transparent'
                }`}
                aria-hidden="true"
              >
                <Check className="size-3" strokeWidth={3.5} />
              </span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
