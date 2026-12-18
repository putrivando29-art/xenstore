import { Check, Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { Product } from '../../data/types'
import { useAddToCart } from '../../hooks/useAddToCart'
import { useCartStore } from '../../store/cartStore'
import { isOutOfStock, maxQtyFor } from '../../utils/stock'

export function AddToCartButton({ product }: { product: Product }) {
  const addToCart = useAddToCart()
  const inCart = useCartStore((s) => s.lines.find((l) => l.id === product.id)?.qty ?? 0)
  const [justAdded, setJustAdded] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const soldOut = isOutOfStock(product.stock)
  const atMax = !soldOut && inCart >= maxQtyFor(product.stock)
  const disabled = soldOut || atMax

  const label = soldOut ? 'Stok habis' : atMax ? 'Maks. di keranjang' : justAdded ? 'Ditambahkan' : 'Add to cart'

  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.95 }}
      onClick={(e) => {
        e.stopPropagation()
        const r = addToCart(product)
        if (r === 'added' || r === 'incremented') {
          setJustAdded(true)
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => setJustAdded(false), 1100)
        }
      }}
      className={`relative flex h-10 w-full items-center justify-center gap-1.5 overflow-hidden rounded-ctl font-display text-[13px] font-semibold uppercase tracking-[0.04em] transition-colors sm:text-sm ${
        disabled
          ? 'cursor-not-allowed border border-line bg-transparent text-muted'
          : 'bg-lime text-carbon hover:bg-[#b4ef4f] active:bg-lime-press'
      }`}
      aria-label={disabled ? `${product.name}: ${label}` : `Tambah ${product.name} ke keranjang`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={label}
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="flex items-center gap-1.5 whitespace-nowrap"
        >
          {!disabled && (justAdded ? <Check className="size-4" strokeWidth={3} /> : <Plus className="size-4" strokeWidth={3} />)}
          {label}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  )
}
