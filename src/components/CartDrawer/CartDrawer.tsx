import { ShoppingBag, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { selectTotalPrice, selectTotalUnits, useCartStore } from '../../store/cartStore'
import { useUIStore } from '../../store/uiStore'
import { formatRupiah } from '../../utils/currency'
import { buildOrderMessage, buildWhatsappUrl, getWhatsappNumber, openWhatsapp } from '../../utils/whatsapp'
import { WhatsappIcon } from '../Icons/WhatsappIcon'
import { CartLineRow } from './CartLineRow'

export function CartDrawer() {
  const open = useUIStore((s) => s.cartOpen)
  const close = useUIStore((s) => s.closeCart)
  const toast = useUIStore((s) => s.toast)
  const lines = useCartStore((s) => s.lines)
  const clear = useCartStore((s) => s.clear)
  const units = useCartStore(selectTotalUnits)
  const total = useCartStore(selectTotalPrice)
  const panel = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)

  // Kunci scroll halaman, fokus ke panel, Esc untuk menutup, fokus tetap di dalam panel.
  useEffect(() => {
    if (!open) return
    const prevFocus = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key !== 'Tab' || !panel.current) return
      const f = panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      prevFocus?.focus()
    }
  }, [open, close])

  const checkout = () => {
    const current = useCartStore.getState().lines
    if (current.length === 0) {
      toast({ tone: 'info', title: 'Keranjang kosong', body: 'Tambahkan produk dulu sebelum checkout.' })
      return
    }
    const number = getWhatsappNumber()
    if (!number) {
      toast({
        tone: 'error',
        title: 'Checkout belum bisa',
        body: 'Nomor WhatsApp seller belum diatur. Hubungi pemilik toko.',
      })
      if (import.meta.env.DEV) console.warn('Isi storeConfig.whatsappNumber di src/config/storeConfig.ts')
      return
    }
    openWhatsapp(buildWhatsappUrl(number, buildOrderMessage(current)))
    toast({
      tone: 'info',
      title: 'Pesanan dikirim ke WhatsApp',
      body: 'Kirim pesannya, lalu tunggu seller membalas untuk info pembayaran.',
    })
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={close}
            aria-hidden="true"
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="absolute inset-y-0 right-0 flex w-[92vw] max-w-[440px] flex-col border-l border-line bg-charcoal"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 40 }}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-baseline gap-2">
                <h2 id="cart-title" className="font-display text-xl font-bold uppercase text-ink">
                  Keranjang
                </h2>
                <span className="text-sm tabular-nums text-muted">{units} produk</span>
              </div>
              <div className="flex items-center gap-1">
                {lines.length > 0 && (
                  <button
                    type="button"
                    onClick={clear}
                    className="h-9 rounded-md px-2.5 text-sm text-muted transition-colors hover:bg-hover hover:text-danger"
                  >
                    Kosongkan
                  </button>
                )}
                <motion.button
                  ref={closeBtn}
                  type="button"
                  onClick={close}
                  whileTap={{ scale: 0.9 }}
                  className="grid size-10 place-items-center rounded-ctl text-muted transition-colors hover:bg-hover hover:text-ink"
                  aria-label="Tutup keranjang"
                >
                  <X className="size-5" />
                </motion.button>
              </div>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
                <span className="grid size-14 place-items-center rounded-card bg-hover text-muted">
                  <ShoppingBag className="size-6" aria-hidden="true" />
                </span>
                <p className="font-display text-lg font-semibold text-ink">Keranjang masih kosong</p>
                <p className="text-sm text-muted">Pilih gamepass atau item di katalog, lalu tekan Add to cart.</p>
                <button
                  type="button"
                  onClick={() => {
                    close()
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  className="mt-2 h-11 rounded-ctl border border-line px-5 font-display text-sm font-semibold text-ink transition-colors hover:border-lime hover:text-lime"
                >
                  Lihat katalog
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto overscroll-contain px-5">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <CartLineRow key={l.id} line={l} />
                    ))}
                  </AnimatePresence>
                </ul>

                <div className="border-t border-line bg-carbon px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
                  <dl className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-muted">
                      <dt>Total produk</dt>
                      <dd className="tabular-nums text-ink">{units}</dd>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <dt className="text-muted">Total harga</dt>
                      <dd className="font-display text-2xl font-bold tabular-nums text-lime">{formatRupiah(total)}</dd>
                    </div>
                  </dl>
                  <motion.button
                    type="button"
                    onClick={checkout}
                    whileTap={{ scale: 0.97 }}
                    className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-ctl bg-lime font-display text-[15px] font-bold uppercase tracking-[0.03em] text-carbon transition-colors hover:bg-[#b4ef4f] active:bg-lime-press"
                  >
                    <WhatsappIcon className="size-5" />
                    Checkout via WhatsApp
                  </motion.button>
                  <p className="mt-2.5 text-center text-xs text-muted">Pembayaran dan pengiriman dikonfirmasi seller lewat chat.</p>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
