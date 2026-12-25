import type { Env } from '../../../server/env'
import { error } from '../../../server/http'
import { IMAGE_PATH } from '../../../server/images'

export const onRequestGet: PagesFunction<Env, 'id'> = async ({ env, params }) => {
  const id = String(params.id)
  if (!IMAGE_PATH.test(`/api/images/${id}`)) return error(404, 'Foto tidak ditemukan.')
  const row = await env.DB.prepare('SELECT mime, data FROM images WHERE id = ?')
    .bind(id)
    .first<{ mime: string; data: number[] }>()
    .catch((err: unknown) => {
      // Tabel baru dibuat saat upload pertama.
      if (String(err).includes('no such table')) return null
      throw err
    })
  if (!row) return error(404, 'Foto tidak ditemukan.')
  return new Response(new Uint8Array(row.data), {
    headers: {
      'Content-Type': row.mime,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
