import { AnimatePresence, motion } from 'motion/react'
import { useCatalog } from '../hooks/useCatalog'
import { useFilteredProducts } from '../hooks/useFilteredProducts'
import { useUIStore } from '../store/uiStore'
import { EmptyState } from './EmptyState'
import { GameSelector } from './GameSelector/GameSelector'
import { GamepassCarousel } from './GamepassCarousel/GamepassCarousel'
import { ItemGrid } from './ItemGrid/ItemGrid'
import { SectionHeading } from './SectionHeading'

export function Catalog() {
  const status = useCatalog((s) => s.status)
  const load = useCatalog((s) => s.load)
  const selectedGameId = useUIStore((s) => s.selectedGameId)
  const setQuery = useUIStore((s) => s.setQuery)
  const rawQuery = useUIStore((s) => s.query)
  const { query, gamepasses, items, total } = useFilteredProducts()
  const loading = status === 'loading'
  const clear = { label: 'Hapus pencarian', onClick: () => setQuery('') }

  // Kunci transisi: berganti saat game atau hasil pencarian berubah.
  const viewKey = query ? `q` : `g:${selectedGameId}`

  return (
    <div id="catalog" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="py-8 sm:py-10">
        <GameSelector />
      </div>

      <div aria-live="polite" className="sr-only">
        {query && !loading ? `${total} produk cocok dengan ${rawQuery}` : ''}
      </div>

      {status === 'error' && (
        <EmptyState
          title="Katalog gagal dimuat"
          body="Periksa koneksi internet lalu coba lagi."
          action={{ label: 'Muat ulang', onClick: () => void load() }}
        />
      )}

      {query && !loading && (
        <p className="mb-6 text-sm text-muted">
          <span className="font-semibold text-ink">{total}</span> hasil untuk “<span className="text-ink">{rawQuery.trim()}</span>”
        </p>
      )}

      {query && !loading && total === 0 ? (
        <div className="pb-16">
          <EmptyState
            title="Tidak ada produk yang cocok"
            body="Coba kata lain, misalnya nama hero, “vip”, atau nama game."
            action={clear}
          />
        </div>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={viewKey}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {(loading || gamepasses.length > 0 || !query) && (
              <section aria-labelledby="gamepasses" className="pb-12 sm:pb-16">
                <SectionHeading id="gamepasses" index="01" title="Gamepasses" count={loading ? undefined : gamepasses.length} />
                {!loading && gamepasses.length === 0 ? (
                  <EmptyState title="Belum ada gamepass" body="Gamepass untuk game ini belum tersedia. Cek lagi nanti atau tanya seller lewat WhatsApp." />
                ) : (
                  <GamepassCarousel products={gamepasses} loading={loading} />
                )}
              </section>
            )}

            {(loading || items.length > 0 || !query) && (
              <section aria-labelledby="items" className="pb-14 sm:pb-20">
                <SectionHeading id="items" index="02" title="Items" count={loading ? undefined : items.length} />
                {!loading && items.length === 0 ? (
                  <EmptyState title="Belum ada item" body="Item untuk game ini belum tersedia. Cek lagi nanti atau tanya seller lewat WhatsApp." />
                ) : (
                  <ItemGrid products={items} loading={loading} />
                )}
              </section>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  )
}
