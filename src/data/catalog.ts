import type { Catalog } from './types'

/**
 * Memuat katalog secara asinkron (chunk terpisah). Bila nanti katalog
 * dipindah ke API, cukup ganti isi fungsi ini dengan fetch().
 */
export async function loadCatalog(): Promise<Catalog> {
  const [{ games }, { products }] = await Promise.all([import('./games'), import('./products')])
  return {
    games: games.filter((g) => g.active),
    products: products.filter((p) => p.active && games.some((g) => g.id === p.gameId && g.active)),
  }
}
