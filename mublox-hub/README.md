# MUBLOX HUB

Katalog script dan executor Roblox dengan halaman unlock di balik ad-link.
React + Vite + Tailwind CSS, Cloudflare Pages Functions, Cloudflare D1.

## Struktur

```
mublox-hub/
  schema.sql, seed.sql     tabel D1 dan data contoh
  wrangler.toml            konfigurasi Pages dan binding D1
  functions/               API dan route /c/:code
    api/items, go, unlock  endpoint publik
    api/admin              login, sesi, CRUD, pengaturan
    c/[code].ts            meta noindex dan cek referrer
  server/                  auth, validasi, akses data (bukan route)
  shared/types.ts          tipe yang dipakai frontend dan backend
  src/                     aplikasi React (pages, components, lib)
  public/                  favicon dan _headers
```

## Menjalankan di komputer sendiri

```bash
cd mublox-hub
npm install
cp .dev.vars.example .dev.vars   # lalu ganti password
npm run db:local                 # buat tabel dan data contoh
npm run preview                  # build lalu jalankan di http://localhost:8788
```

Panel admin ada di `/admin`. Untuk pengembangan dengan hot reload, biarkan `npm run preview` berjalan lalu jalankan `npm run dev` di terminal kedua.

## Deploy ke Cloudflare Pages

1. Login dan buat database:

   ```bash
   npx wrangler login
   npx wrangler d1 create mublox-hub-db
   ```

2. Salin `database_id` dari output ke `wrangler.toml` (ganti ID yang sudah ada bila memakai database lain).
3. Buat tabel di database produksi:

   ```bash
   npm run db:remote
   ```

   Opsional, isi data contoh: `npm run db:seed:remote`. Unlock code data contoh tertulis di repo ini, jadi hapus item contoh sebelum situs dibuka untuk umum.

4. Buat project, atur password admin, lalu deploy:

   ```bash
   npx wrangler pages project create mublox-hub --production-branch main
   npx wrangler pages secret put ADMIN_PASSWORD --project-name mublox-hub
   npx wrangler pages secret put SESSION_SECRET --project-name mublox-hub
   npm run deploy
   ```

`ADMIN_PASSWORD` juga bisa diatur di dashboard: Workers & Pages, pilih project, Settings, Variables and Secrets, tipe Secret. Deploy ulang setelah mengubahnya.

Bila memakai integrasi Git, isi: Root directory `mublox-hub`, Build command `npm run build`, Output directory `dist`.

## Alur ad-link

1. Buat item di `/admin`, simpan, lalu salin Unlock URL.
2. Pakai URL itu sebagai tujuan di layanan iklan.
3. Tempel link iklan ke kolom Ad-Link, simpan.

## Batas keamanan yang perlu diketahui

- API publik tidak pernah mengirim isi script, URL download, ad-link, atau unlock code.
- Siapa pun yang sudah sampai di `/c/...` bisa membagikan URL itu. Gunakan Regenerate URL bila bocor, lalu perbarui link iklan.
- `require_ad_referrer` hanya penghalang ringan. Header Referer bisa dipalsukan, dan sebagian browser atau layanan iklan tidak mengirimnya sehingga pengunjung sah ikut tertolak. Uji dulu dengan link iklanmu.
- Angka "Buka Unlock" menghitung pembukaan halaman unlock, bukan klik tombol Copy.
- Login admin dibatasi 8 percobaan gagal per 15 menit per IP.

## Risiko di luar kode

- [Roblox Community Standards](https://about.roblox.com/community-standards) melarang cheating dan exploit. Pengguna script bisa terkena sanksi akun.
- Pasang hanya link download dari sumber resmi executor dan periksa berkasnya. Berkas yang kamu tautkan menjadi tanggung jawabmu.

## Referensi

- [Pages Functions: konfigurasi Wrangler](https://developers.cloudflare.com/pages/functions/wrangler-configuration/)
- [Pages Functions: bindings](https://developers.cloudflare.com/pages/functions/bindings/)
