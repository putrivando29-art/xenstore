import { ShoppingBag } from 'lucide-react'
import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { forwardRef, useEffect } from 'react'
import { selectTotalUnits, useCartStore } from '../../store/cartStore'
import { useUIStore } from '../../store/uiStore'

export const CartButton = forwardRef<HTMLButtonElement>(function CartButton(_, ref) {
  const units = useCartStore(selectTotalUnits)
  const pulse = useUIStore((s) => s.cartPulse)
  const openCart = useUIStore((s) => s.openCart)
  const controls = useAnimationControls()

  useEffect(() => {
    if (pulse === 0) return
    controls.start({ scale: [1, 1.18, 0.94, 1], rotate: [0, -8, 6, 0], transition: { duration: 0.45 } })
  }, [pulse, controls])

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={openCart}
      whileTap={{ scale: 0.92 }}
      className="relative grid size-11 shrink-0 place-items-center rounded-ctl border border-line bg-charcoal text-ink transition-colors hover:border-lime/60 hover:bg-hover"
      aria-label={`Buka keranjang, ${units} produk`}
    >
      <motion.span animate={controls} className="grid place-items-center">
        <ShoppingBag className="size-5" aria-hidden="true" />
      </motion.span>
      <span
        className={`absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center overflow-hidden rounded-full px-1 font-display text-[11px] font-bold tabular-nums ${
          units > 0 ? 'bg-lime text-carbon' : 'border border-line bg-carbon text-muted'
        }`}
        aria-hidden="true"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={units}
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 600, damping: 22 }}
          >
            {units > 99 ? '99+' : units}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.button>
  )
})
