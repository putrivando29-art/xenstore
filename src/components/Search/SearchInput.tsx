import { Search, X } from 'lucide-react'
import { motion } from 'motion/react'
import { forwardRef, useId, useState } from 'react'
import { useUIStore } from '../../store/uiStore'

type Props = {
  onSubmit?: () => void
  autoFocus?: boolean
  className?: string
}

export const SearchInput = forwardRef<HTMLInputElement, Props>(function SearchInput(
  { onSubmit, autoFocus, className = '' },
  ref,
) {
  const query = useUIStore((s) => s.query)
  const setQuery = useUIStore((s) => s.setQuery)
  const [focused, setFocused] = useState(false)
  const id = useId()

  return (
    <motion.form
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.()
      }}
      animate={{ borderColor: focused ? '#a3e635' : '#343b45', backgroundColor: focused ? '#2a323d' : '#20252d' }}
      transition={{ duration: 0.18 }}
      className={`flex h-11 items-center gap-2 rounded-ctl border px-3 ${className}`}
    >
      <motion.span animate={{ scale: focused ? 1.08 : 1 }} className={focused ? 'text-lime' : 'text-muted'}>
        <Search className="size-[18px]" aria-hidden="true" />
      </motion.span>
      <label htmlFor={id} className="sr-only">
        Cari produk
      </label>
      <input
        ref={ref}
        id={id}
        type="search"
        autoComplete="off"
        autoFocus={autoFocus}
        enterKeyHint="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && query) {
            e.stopPropagation()
            setQuery('')
          }
        }}
        placeholder="Cari gamepass, item, atau game"
        className="min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-muted/80 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          whileTap={{ scale: 0.85 }}
          onClick={() => setQuery('')}
          className="grid size-7 place-items-center rounded-md text-muted hover:bg-line hover:text-ink"
          aria-label="Hapus pencarian"
        >
          <X className="size-4" />
        </motion.button>
      )}
    </motion.form>
  )
})
