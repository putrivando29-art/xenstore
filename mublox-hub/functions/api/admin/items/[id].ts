import type { Env } from '../../../../server/env'
import { error, json } from '../../../../server/http'
import { pruneImages } from '../../../../server/images'
import { parseItemInput, toAdmin, WRITE_COLUMNS, writeValues, type Row } from '../../../../server/items'

export const onRequestPut: PagesFunction<Env, 'id'> = async ({ env, params, request, waitUntil }) => {
  const parsed = parseItemInput(await request.json().catch(() => null))
  if ('error' in parsed) return error(400, parsed.error)

  const assignments = WRITE_COLUMNS.map((c) => `${c} = ?`).join(', ')
  try {
    const row = await env.DB.prepare(
      `UPDATE items SET ${assignments}, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ? RETURNING *`,
    )
      .bind(...writeValues(parsed.data), Number(params.id))
      .first<Row>()
    waitUntil(pruneImages(env))
    return row ? json({ item: toAdmin(row) }) : error(404, 'Item tidak ditemukan.')
  } catch (err) {
    if (String(err).includes('items.slug')) return error(409, 'Slug sudah dipakai item lain.')
    throw err
  }
}

export const onRequestDelete: PagesFunction<Env, 'id'> = async ({ env, params, waitUntil }) => {
  const res = await env.DB.prepare('DELETE FROM items WHERE id = ?').bind(Number(params.id)).run()
  waitUntil(pruneImages(env))
  return res.meta.changes ? json({ ok: true }) : error(404, 'Item tidak ditemukan.')
}
