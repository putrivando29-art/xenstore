import type { Env } from '../../../server/env'
import { json } from '../../../server/http'
import { PUBLIC_COLUMNS, toPublic, type Row } from '../../../server/items'

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const { results } = await env.DB.prepare(
    `SELECT ${PUBLIC_COLUMNS} FROM items WHERE is_published = 1 ORDER BY updated_at DESC, id DESC`,
  ).all<Row>()
  return json({ items: results.map(toPublic) })
}
