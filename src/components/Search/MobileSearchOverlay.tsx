import { ArrowLeft } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { useFilteredProducts } from '../../hooks/useFilteredProducts'
import { useUIStore } from '../../store/uiStore'
import { SearchInput } from './SearchInput'

type Props = { open: boolean; onClose: () => void }

export function MobileSearchOverlay({ open, onClose }: Props) {
  const query = useUIStore((s) => s.query)
  const { total } = useFilteredProducts()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const showResults = () => {
    onClose()
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-x-0 top-0 z-50 border-b border-line bg-charcoal px-4 pb-4 pt-3 md:hidden"
          initial={{ y: '-100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ type: 'spring', stiffness: 420, damping: 38 }}
          role="dialog"
          aria-label="Pencarian"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="grid size-11 shrink-0 place-items-center rounded-ctl text-muted hover:bg-hover hover:text-ink"
              aria-label="Tutup pencarian"
            >
              <ArrowLeft className="size-5" />
            </button>
            <SearchInput autoFocus onSubmit={showResults} className="flex-1" />
          </div>
          {query.trim() && (
            <button
              type="button"
              onClick={showResults}
              className="mt-3 flex h-11 w-full items-center justify-center rounded-ctl bg-lime font-display text-sm font-semibold text-carbon active:bg-lime-press"
            >
              {total > 0 ? `Lihat ${total} hasil` : 'Tidak ada hasil, lihat katalog'}
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
