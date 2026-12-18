# XEN STORE

Storefront gamepass dan item Roblox. React + Vite + TypeScript, Tailwind CSS v4, GSAP ScrollTrigger, Motion, Zustand. Keranjang disimpan di LocalStorage, checkout lewat WhatsApp (wa.me).

## Menjalankan

```bash
npm install
npm run dev      # development
npm run build    # production build ke dist/
npm run preview  # cek hasil build
```

## Yang perlu diisi sebelum dipakai

Buka `src/config/storeConfig.ts`:

| Field | Isi |
|---|---|
| `whatsappNumber` | Nomor seller, format `628xxxxxxxxxx` tanpa `+`. Selama masih `628XXXXXXXXXX`, checkout menampilkan pesan "nomor belum diatur". |
| `sellerName` | Nama seller yang tampil di header. Masih placeholder `Nama Seller`. |
| `socials` | Opsional, link media sosial untuk footer. |

Nomor WhatsApp juga bisa diisi lewat environment variable `VITE_WHATSAPP_NUMBER` di dashboard Vercel/Netlify, tanpa mengubah kode.

## Menambah produk atau game

- Game: tambah objek di `src/data/games.ts`.
- Produk: tambah objek di `src/data/products.ts`, gambar di `public/products/`.
- `price` integer Rupiah. `stock` angka untuk item; `null` untuk gamepass (tidak dibatasi stok, kuantitas dibatasi `maxQtyUnlimited`).
- `active: false` menyembunyikan produk tanpa menghapusnya.

Tidak ada komponen UI yang perlu diubah.

## Deploy

- **Vercel**: import repo, framework terdeteksi Vite (`vercel.json` sudah ada).
- **Netlify**: import repo, `netlify.toml` sudah mengatur build command dan folder `dist`.
