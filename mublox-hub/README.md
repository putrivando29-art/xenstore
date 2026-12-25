# MUBLOX HUB

Katalog script dan executor Roblox dengan halaman unlock di balik ad-link.
React + Vite + Tailwind CSS, Cloudflare Workers, Cloudflare D1.

## Struktur

```
mublox-hub/
  schema.sql, seed.sql     tabel D1 dan data contoh
  wrangler.toml            konfigurasi Worker dan binding D1
  functions/               API dan route /c/:code, dikompilasi ke .worker/ saat build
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

## Deploy ke Cloudflare Workers

Lewat dashboard (Workers & Pages, Create application, From Git repository):

| Kolom | Isi |
|---|---|
| Worker name | `mublox-hub` (harus sama dengan `name` di `wrangler.toml`) |
| Production branch | `main` |
| Root directory / Path | `mublox-hub` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

1. Buat database D1 `mublox-hub-db`, jalankan isi `schema.sql` di tab Console, dan pastikan `database_id` di `wrangler.toml` sesuai.
2. Di Worker, buka Settings, Variables and Secrets, lalu tambah Secret `ADMIN_PASSWORD` (dan opsional `SESSION_SECRET`).

Lewat terminal:

```bash
npx wrangler login
npm run db:remote
npm run deploy
npx wrangler secret put ADMIN_PASSWORD
```

`seed.sql` hanya data contoh. Unlock code-nya tertulis di repo ini, jadi jangan dipakai di situs publik.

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

- [Migrasi dari Pages ke Workers](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/)
- [Batas dan harga Workers](https://developers.cloudflare.com/workers/platform/pricing/)
