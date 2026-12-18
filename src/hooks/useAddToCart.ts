import { useCallback } from 'react'
import type { Product } from '../data/types'
import { useCartStore } from '../store/cartStore'
import { useUIStore } from '../store/uiStore'

export function useAddToCart() {
  const add = useCartStore((s) => s.add)
  const toast = useUIStore((s) => s.toast)
  const pulseCart = useUIStore((s) => s.pulseCart)

  return useCallback(
    (product: Product) => {
      const result = add(product)
      switch (result) {
        case 'added':
        case 'incremented':
          pulseCart()
          toast({
            tone: 'success',
            title: result === 'added' ? 'Masuk keranjang' : 'Jumlah ditambah',
            body: product.name,
          })
          break
        case 'max-reached':
          toast({ tone: 'info', title: 'Sudah batas maksimum', body: `${product.name} tidak bisa ditambah lagi.` })
          break
        case 'out-of-stock':
          toast({ tone: 'error', title: 'Stok habis', body: product.name })
          break
      }
      return result
    },
    [add, pulseCart, toast],
  )
}
