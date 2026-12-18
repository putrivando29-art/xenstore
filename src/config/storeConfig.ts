/**
 * Central store configuration. Edit this file to rebrand the storefront
 * or change contact details; no component needs to change.
 */

export type SocialLink = {
  label: string
  url: string
}

export const storeConfig = {
  storeName: 'XEN STORE',
  tagline: 'Gamepass & item Roblox',
  description:
    'Toko gamepass dan item Roblox. Pilih produk, masukkan ke keranjang, lalu selesaikan pesanan langsung dengan seller lewat WhatsApp.',

  /** Bila sama dengan storeName, baris "by ..." di header disembunyikan. */
  sellerName: 'XEN STORE',

  logo: '/logo.svg',

  /**
   * Nomor WhatsApp seller, format internasional tanpa "+" atau spasi.
   * Contoh: "6281234567890". Selama masih berisi "X", checkout dan tombol
   * kontak akan menampilkan pesan bahwa nomor belum diatur.
   * Bisa juga diisi lewat environment variable VITE_WHATSAPP_NUMBER
   * (misalnya di dashboard Vercel/Netlify) tanpa mengubah file ini.
   */
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '6282180120857',

  /** Batas kuantitas per produk yang tidak punya stok terbatas (gamepass). */
  maxQtyUnlimited: 10,

  /** Isi bila ada, contoh: { label: 'Instagram', url: 'https://instagram.com/...' } */
  socials: [] as SocialLink[],

  copyrightYear: 2026,
} as const
