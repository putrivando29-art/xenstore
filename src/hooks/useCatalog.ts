import { create } from 'zustand'
import { loadCatalog } from '../data/catalog'
import type { Catalog } from '../data/types'
import { useCartStore } from '../store/cartStore'
import { useUIStore } from '../store/uiStore'

type CatalogState = {
  status: 'loading' | 'ready' | 'error'
  catalog: Catalog
  load: () => Promise<void>
}

export const useCatalog = create<CatalogState>()((set, get) => ({
  status: 'loading',
  catalog: { games: [], products: [] },
  load: async () => {
    if (get().status === 'ready') return
    set({ status: 'loading' })
    try {
      const catalog = await loadCatalog()
      set({ status: 'ready', catalog })
      useCartStore.getState().syncWithCatalog(catalog.products)
      const ui = useUIStore.getState()
      if (!ui.selectedGameId && catalog.games[0]) ui.selectGame(catalog.games[0].id)
    } catch (err) {
      console.error('Gagal memuat katalog', err)
      set({ status: 'error' })
    }
  },
}))
