import { Minus, Plus, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCartStore, type CartLine } from '../../store/cartStore'
import { formatRupiah } from '../../utils/currency'
import { maxQtyFor } from '../../utils/stock'

const TYPE_LABEL = { gamepass: 'Gamepass', item: 'Item' } as const

export function CartLineRow({ line }: { line: CartLine }) {
  const increment = useCartStore((s) => s.increment)
  const decrement = useCartStore((s) => s.decrement)
  const remove = useCartStore((s) => s.remove)
  const max = maxQtyFor(line.stock)
  const atMax = line.qty >= max

  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.18 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
      className="flex gap-3 border-b border-line py-4 last:border-b-0"
    >
      <img src={line.image} alt="" className="size-[72px] shrink-0 rounded-[10px] bg-sunken object-contain p-1" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-display text-[15px] font-semibold leading-tight text-ink">{line.name}</p>
            <p className="mt-0.5 text-xs text-muted">
              {TYPE_LABEL[line.type]} · {formatRupiah(line.price)}
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={() => remove(line.id)}
            className="-mr-1.5 -mt-1 grid size-9 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-hover hover:text-danger"
            aria-label={`Hapus ${line.name} dari keranjang`}
          >
            <Trash2 className="size-4" />
          </motion.button>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="flex items-center rounded-ctl border border-line" role="group" aria-label={`Jumlah ${line.name}`}>
            <QtyButton label="Kurangi" onClick={() => decrement(line.id)}>
              <Minus className="size-3.5" strokeWidth={2.75} />
            </QtyButton>
            <span className="relative grid h-9 w-8 place-items-center overflow-hidden font-display text-sm font-semibold tabular-nums text-ink" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={line.qty}
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -12, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {line.qty}
                </motion.span>
              </AnimatePresence>
            </span>
            <QtyButton label="Tambah" disabled={atMax} onClick={() => increment(line.id)}>
              <Plus className="size-3.5" strokeWidth={2.75} />
            </QtyButton>
          </div>
          <div className="text-right">
            {atMax && <p className="text-[11px] text-muted">{line.stock !== null ? `Stok tersisa ${line.stock}` : `Maks. ${max}`}</p>}
            <p className="font-display text-[15px] font-bold tabular-nums text-lime">{formatRupiah(line.price * line.qty)}</p>
          </div>
        </div>
      </div>
    </motion.li>
  )
}

function QtyButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.85 }}
      onClick={onClick}
      className="grid size-9 place-items-center text-ink transition-colors hover:text-lime disabled:cursor-not-allowed disabled:text-line"
    >
      {children}
    </motion.button>
  )
}
