import { useMemo } from 'react'
import type { Product } from '../data/types'
import { useUIStore } from '../store/uiStore'
import { useCatalog } from './useCatalog'

export const normalize = (s: string) => s.toLowerCase().normalize('NFKD').replace(/\s+/g, ' ').trim()

/**
 * Tanpa query: produk dari game terpilih.
 * Dengan query: cari di seluruh katalog (nama produk, nama game, jenis, kata kunci).
 */
export function useFilteredProducts() {
  const { games, products } = useCatalog((s) => s.catalog)
  const query = useUIStore((s) => s.query)
  const selectedGameId = useUIStore((s) => s.selectedGameId)

  return useMemo(() => {
    const q = normalize(query)
    const gameName = new Map(games.map((g) => [g.id, g.name]))
    let list: Product[]
    if (q) {
      const terms = q.split(' ')
      list = products.filter((p) => {
        const hay = normalize(
          [p.name, gameName.get(p.gameId) ?? '', p.type, ...(p.keywords ?? [])].join(' '),
        )
        return terms.every((t) => hay.includes(t))
      })
    } else {
      list = products.filter((p) => p.gameId === selectedGameId)
    }
    return {
      query: q,
      gamepasses: list.filter((p) => p.type === 'gamepass'),
      items: list.filter((p) => p.type === 'item'),
      total: list.length,
    }
  }, [games, products, query, selectedGameId])
}
