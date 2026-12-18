import { create } from 'zustand'

export type ToastTone = 'success' | 'info' | 'error'
export type Toast = { id: number; tone: ToastTone; title: string; body?: string }

type UIState = {
  cartOpen: boolean
  openCart: () => void
  closeCart: () => void

  query: string
  setQuery: (q: string) => void

  selectedGameId: string | null
  selectGame: (id: string) => void

  /** Naik setiap kali produk berhasil masuk keranjang; dipakai untuk animasi ikon. */
  cartPulse: number
  pulseCart: () => void

  toasts: Toast[]
  toast: (t: Omit<Toast, 'id'>) => void
  dismissToast: (id: number) => void
}

let toastId = 0

export const useUIStore = create<UIState>()((set, get) => ({
  cartOpen: false,
  openCart: () => set({ cartOpen: true }),
  closeCart: () => set({ cartOpen: false }),

  query: '',
  setQuery: (query) => set({ query }),

  selectedGameId: null,
  selectGame: (selectedGameId) => set({ selectedGameId }),

  cartPulse: 0,
  pulseCart: () => set({ cartPulse: get().cartPulse + 1 }),

  toasts: [],
  toast: (t) => {
    const id = ++toastId
    // Maksimal 3 toast sekaligus agar tidak menumpuk.
    set({ toasts: [...get().toasts.slice(-2), { ...t, id }] })
    window.setTimeout(() => get().dismissToast(id), t.tone === 'error' ? 4200 : 2600)
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}))
