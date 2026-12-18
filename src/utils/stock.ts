import { storeConfig } from '../config/storeConfig'

/** Kuantitas maksimum yang boleh ada di keranjang untuk sebuah produk. */
export function maxQtyFor(stock: number | null): number {
  return stock === null ? storeConfig.maxQtyUnlimited : Math.max(0, stock)
}

export function isOutOfStock(stock: number | null): boolean {
  return stock !== null && stock <= 0
}
