import type { Env } from '../../../server/env'
import { error, json } from '../../../server/http'
import { PUBLIC_COLUMNS, toPublic, type Row } from '../../../server/items'
import type { PublicItemDetail } from '../../../shared/types'

export const onRequestGet: PagesFunction<Env, 'slug'> = async ({ env, params }) => {
  const row = await env.DB.prepare(
    `UPDATE items SET views_count = views_count + 1 WHERE slug = ? AND is_published = 1
     RETURNING ${PUBLIC_COLUMNS}, notes, (ad_link_url <> '') AS has_ad_link`,
  )
    .bind(String(params.slug))
    .first<Row>()
  if (!row) return error(404, 'Item tidak ditemukan.')

  const item: PublicItemDetail = {
    ...toPublic(row),
    notes: String(row.notes),
    has_ad_link: Boolean(row.has_ad_link),
    go_url: `/api/go/${encodeURIComponent(String(row.slug))}`,
  }
  return json({ item })
}
