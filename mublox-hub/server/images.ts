import type { Env } from './env'

export const IMAGE_PATH = /^\/api\/images\/[a-z0-9]{12}$/
/** Satu baris D1 dibatasi 2 MB. Browser sudah mengecilkan foto jauh di bawah ini. */
export const MAX_IMAGE_BYTES = 1_500_000

const CREATE_TABLE =
  "CREATE TABLE IF NOT EXISTS images (id TEXT PRIMARY KEY, mime TEXT NOT NULL, data BLOB NOT NULL, created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')))"

/** Tipe ditentukan dari isi file, bukan dari header kiriman. SVG sengaja ditolak. */
export function sniffImage(bytes: Uint8Array): string | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to))
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes[0] === 0x89 && ascii(1, 4) === 'PNG') return 'image/png'
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp'
  return null
}

export async function saveImage(env: Env, id: string, mime: string, data: ArrayBuffer): Promise<void> {
  await env.DB.batch([
    env.DB.prepare(CREATE_TABLE),
    env.DB.prepare('INSERT INTO images (id, mime, data) VALUES (?, ?, ?)').bind(id, mime, data),
  ])
}

/** Hapus foto yang tidak dipakai item mana pun. Jeda 1 jam melindungi item yang sedang disimpan. */
export async function pruneImages(env: Env): Promise<void> {
  await env.DB.batch([
    env.DB.prepare(CREATE_TABLE),
    env.DB.prepare(
      `DELETE FROM images WHERE created_at < strftime('%s', 'now') - 3600
       AND '/api/images/' || id NOT IN (SELECT thumbnail_url FROM items)`,
    ),
  ])
}
