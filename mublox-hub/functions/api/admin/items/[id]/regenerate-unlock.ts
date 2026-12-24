import type { Env } from '../../../../../server/env'
import { error, json } from '../../../../../server/http'
import { newUnlockCode, toAdmin, type Row } from '../../../../../server/items'

export const onRequestPost: PagesFunction<Env, 'id'> = async ({ env, params }) => {
  const row = await env.DB.prepare('UPDATE items SET unlock_code = ? WHERE id = ? RETURNING *')
    .bind(newUnlockCode(), Number(params.id))
    .first<Row>()
  return row ? json({ item: toAdmin(row) }) : error(404, 'Item tidak ditemukan.')
}
