import { storeConfig } from '../config/storeConfig'
import type { CartLine } from '../store/cartStore'
import { formatRupiah } from './currency'

const TYPE_LABEL = { gamepass: 'Gamepass', item: 'Item' } as const

export function getWhatsappNumber(): string | null {
  const n = storeConfig.whatsappNumber.trim()
  return /^\d{9,15}$/.test(n) ? n : null
}

export function formatPhone(n: string): string {
  const rest = n.slice(2)
  const m = rest.match(/^(\d{3})(\d{4})(\d+)$/)
  return `+${n.slice(0, 2)} ${m ? `${m[1]}-${m[2]}-${m[3]}` : rest}`
}

export function buildOrderMessage(lines: CartLine[]): string {
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const body = lines
    .map(
      (l, i) =>
        `${i + 1}. ${l.name}\n` +
        `   Jenis: ${TYPE_LABEL[l.type]}\n` +
        `   Harga: ${formatRupiah(l.price)}\n` +
        `   Qty: ${l.qty}\n` +
        `   Subtotal: ${formatRupiah(l.price * l.qty)}`,
    )
    .join('\n\n')

  return [
    `Halo ${storeConfig.storeName}, saya ingin melakukan pemesanan.`,
    '',
    'DETAIL PESANAN:',
    '',
    body,
    '',
    '--------------------------------',
    `TOTAL: ${formatRupiah(total)}`,
    '',
    'Mohon informasi mengenai pembayaran dan proses pengiriman item.',
    '',
    'Terima kasih.',
  ].join('\n')
}

export function buildWhatsappUrl(number: string, message?: string): string {
  const base = `https://wa.me/${number}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

/** Membuka WhatsApp di tab baru; bila popup diblokir, pindah di tab yang sama. */
export function openWhatsapp(url: string): void {
  const win = window.open(url, '_blank')
  if (win) win.opener = null
  else window.location.href = url
}
