/* DATA CONTOH untuk pengujian. Bukan script atau executor asli. */
/* Hapus lewat panel admin sebelum situs dipakai publik. */
INSERT OR IGNORE INTO items
  (type, title, slug, game_or_platform, version, status, tags_json, description, notes, script_content, download_url, install_notes, unlock_code, is_published)
VALUES
  ('script', 'CONTOH Script Halo', 'contoh-script-halo', 'Contoh Game A', 'v1.0', 'working', '["Keyless","Free","Contoh"]',
   'Ini data contoh untuk menguji alur katalog, detail, dan halaman copy.

## Fitur
- Menampilkan pesan di output console
- Aman dijalankan, tidak mengubah apa pun',
   'Data contoh. Ganti dengan catatan kompatibilitas yang benar.',
   'print("Halo dari data contoh")', '', '', 'demo1a2b3c4d', 1),
  ('script', 'CONTOH Script Hitung', 'contoh-script-hitung', 'Contoh Game B', 'v0.2', 'updating', '["Key System","Contoh"]',
   'Data contoh kedua dengan status Updating.

- Menghitung 1 sampai 5',
   '', 'for i = 1, 5 do
    print("Hitungan", i)
end', '', '', 'demo5e6f7g8h', 1),
  ('executor', 'CONTOH Executor Windows', 'contoh-executor-windows', 'Windows', 'v1.0', 'working', '["Free","Contoh"]',
   'Data contoh executor. Link download mengarah ke example.com, tidak ada berkas asli.

- Contoh daftar fitur',
   'Data contoh.', '', 'https://example.com/', '1. Ini hanya contoh.
2. Ganti dengan petunjuk instalasi asli.', 'demo9j0k1m2n', 1),
  ('executor', 'CONTOH Executor Mobile', 'contoh-executor-mobile', 'Android, iOS', '', 'patched', '["Key System","Contoh"]',
   'Data contoh dengan status Patched.',
   '', '', 'https://example.com/', '', 'demo3p4q5r6s', 1);
