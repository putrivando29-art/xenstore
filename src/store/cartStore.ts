import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Product, ProductType } from '../data/types'
import { isOutOfStock, maxQtyFor } from '../utils/stock'

/** Snapshot produk di keranjang. Disinkronkan ulang dengan katalog saat dimuat. */
export type CartLine = {
  id: string
  name: string
  type: ProductType
  image: string
  price: number
  stock: number | null
  qty: number
}

export type AddResult = 'added' | 'incremented' | 'out-of-stock' | 'max-reached'

type CartState = {
  lines: CartLine[]
  add: (product: Product) => AddResult
  setQty: (id: string, qty: number) => void
  increment: (id: string) => boolean
  decrement: (id: string) => void
  remove: (id: string) => void
  clear: () => void
  /** Samakan harga/stok dengan katalog terbaru; buang produk yang sudah tidak ada. */
  syncWithCatalog: (products: Product[]) => void
}

const clampQty = (qty: number, stock: number | null) => Math.min(Math.max(0, Math.floor(qty)), maxQtyFor(stock))

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],

      add: (product) => {
        if (isOutOfStock(product.stock)) return 'out-of-stock'
        const max = maxQtyFor(product.stock)
        const existing = get().lines.find((l) => l.id === product.id)
        if (existing) {
          if (existing.qty >= max) return 'max-reached'
          set({ lines: get().lines.map((l) => (l.id === product.id ? { ...l, qty: l.qty + 1 } : l)) })
          return 'incremented'
        }
        const line: CartLine = {
          id: product.id,
          name: product.name,
          type: product.type,
          image: product.image,
          price: product.price,
          stock: product.stock,
          qty: 1,
        }
        set({ lines: [...get().lines, line] })
        return 'added'
      },

      setQty: (id, qty) => {
        set({
          lines: get()
            .lines.map((l) => (l.id === id ? { ...l, qty: clampQty(qty, l.stock) } : l))
            .filter((l) => l.qty > 0),
        })
      },

      increment: (id) => {
        const line = get().lines.find((l) => l.id === id)
        if (!line || line.qty >= maxQtyFor(line.stock)) return false
        get().setQty(id, line.qty + 1)
        return true
      },

      decrement: (id) => {
        const line = get().lines.find((l) => l.id === id)
        if (line) get().setQty(id, line.qty - 1)
      },

      remove: (id) => set({ lines: get().lines.filter((l) => l.id !== id) }),

      clear: () => set({ lines: [] }),

      syncWithCatalog: (products) => {
        const byId = new Map(products.map((p) => [p.id, p]))
        const lines = get()
          .lines.map((l) => {
            const p = byId.get(l.id)
            if (!p) return null
            return {
              ...l,
              name: p.name,
              type: p.type,
              image: p.image,
              price: p.price,
              stock: p.stock,
              qty: clampQty(l.qty, p.stock),
            }
          })
          .filter((l): l is CartLine => l !== null && l.qty > 0)
        set({ lines })
      },
    }),
    {
      name: 'xenstore-cart',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
    },
  ),
)

export const selectTotalUnits = (s: CartState) => s.lines.reduce((n, l) => n + l.qty, 0)
export const selectTotalPrice = (s: CartState) => s.lines.reduce((n, l) => n + l.price * l.qty, 0)
