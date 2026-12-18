import { useRef } from 'react'
import type { Product } from '../../data/types'
import { useStaggerReveal } from '../../hooks/useStaggerReveal'
import { ItemCard } from '../ProductCard/ProductCard'
import { ProductCardSkeleton } from '../Skeleton/Skeleton'

type Props = { products: Product[]; loading: boolean }

export function ItemGrid({ products, loading }: Props) {
  const grid = useRef<HTMLDivElement>(null)
  useStaggerReveal(grid, products.map((p) => p.id).join(',') + String(loading))

  return (
    <div ref={grid} className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {loading
        ? Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} variant="item" />)
        : products.map((p) => (
            <div key={p.id} data-card>
              <ItemCard product={p} />
            </div>
          ))}
    </div>
  )
}
