import { Gift } from 'lucide-react'
import { motion } from 'motion/react'
import type { Product } from '../../data/types'
import { formatRupiah } from '../../utils/currency'
import { isOutOfStock } from '../../utils/stock'
import { AddToCartButton } from './AddToCartButton'
import { ProductImage } from './ProductImage'

const hover = {
  rest: { y: 0, borderColor: '#343b45', boxShadow: '0 0 0 0 rgb(0 0 0 / 0)' },
  hover: { y: -4, borderColor: '#a3e635', boxShadow: '0 14px 28px -16px rgb(0 0 0 / 0.75)' },
}

function CardShell({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <motion.article
      initial="rest"
      animate="rest"
      whileHover={muted ? undefined : 'hover'}
      variants={hover}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className="group flex h-full flex-col rounded-card border bg-charcoal p-2.5"
    >
      {children}
    </motion.article>
  )
}

export function GamepassCard({ product }: { product: Product }) {
  return (
    <CardShell>
      <div className="relative">
        <ProductImage src={product.image} alt={product.name} aspect="aspect-[4/5]" />
        {product.giftAvailable && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-carbon/90 px-1.5 py-1 font-display text-[11px] font-semibold uppercase leading-none tracking-[0.04em] text-lime">
            <Gift className="size-3" aria-hidden="true" />
            Gift
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <h3 className="line-clamp-2 font-display text-[15px] font-semibold leading-tight text-ink">{product.name}</h3>
        <p className="mt-1 font-display text-lg font-bold tabular-nums text-lime">{formatRupiah(product.price)}</p>
        <div className="mt-auto pt-3">
          <AddToCartButton product={product} />
        </div>
      </div>
    </CardShell>
  )
}

export function ItemCard({ product }: { product: Product }) {
  const soldOut = isOutOfStock(product.stock)
  return (
    <CardShell muted={soldOut}>
      <div className="relative">
        <ProductImage src={product.image} alt={product.name} aspect="aspect-square" dimmed={soldOut} />
        {soldOut && (
          <span className="absolute inset-x-2 top-1/2 -translate-y-1/2 rounded-md border border-danger/60 bg-carbon/90 py-1.5 text-center font-display text-xs font-bold uppercase tracking-[0.06em] text-danger">
            Out of stock
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <h3 className="line-clamp-2 font-display text-[15px] font-semibold leading-tight text-ink sm:text-base">{product.name}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5">
          {product.tradeable ? (
            <span className="rounded-md border border-lime/50 px-1.5 py-0.5 font-display text-[11px] font-semibold uppercase leading-none tracking-[0.04em] text-lime">
              Tradeable
            </span>
          ) : (
            <span className="rounded-md border border-line bg-sunken px-1.5 py-0.5 font-display text-[11px] font-semibold uppercase leading-none tracking-[0.04em] text-muted">
              Non-tradeable
            </span>
          )}
          <span className={`text-xs tabular-nums ${soldOut ? 'text-danger' : 'text-muted'}`}>
            Stok: x{product.stock ?? '∞'}
          </span>
        </div>
        <p className="mt-2 font-display text-lg font-bold tabular-nums text-lime">{formatRupiah(product.price)}</p>
        <div className="mt-auto pt-3">
          <AddToCartButton product={product} />
        </div>
      </div>
    </CardShell>
  )
}
