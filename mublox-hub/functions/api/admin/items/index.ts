import type { Env } from '../../../../server/env'
import { error, json } from '../../../../server/http'
import { newUnlockCode, parseItemInput, toAdmin, WRITE_COLUMNS, writeValues, type Row } from '../../../../server/items'

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const { results } = await env.DB.prepare('SELECT * FROM items ORDER BY updated_at DESC, id DESC').all<Row>()
  return json({ items: results.map(toAdmin) })
}

export const onRequestPost: PagesFunction<Env> = async ({ env, request }) => {
  const parsed = parseItemInput(await request.json().catch(() => null))
  if ('error' in parsed) return error(400, parsed.error)

  const columns = [...WRITE_COLUMNS, 'unlock_code']
  try {
    const row = await env.DB.prepare(
      `INSERT INTO items (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')}) RETURNING *`,
    )
      .bind(...writeValues(parsed.data), newUnlockCode())
      .first<Row>()
    return json({ item: toAdmin(row!) }, 201)
  } catch (err) {
    if (String(err).includes('items.slug')) return error(409, 'Slug sudah dipakai item lain.')
    throw err
  }
}
