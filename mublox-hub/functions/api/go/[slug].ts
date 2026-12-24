import type { Env } from '../../../server/env'
import { error } from '../../../server/http'

export const onRequestGet: PagesFunction<Env, 'slug'> = async ({ env, params, request }) => {
  const row = await env.DB.prepare(
    `UPDATE items SET ad_clicks_count = ad_clicks_count + 1 WHERE slug = ? AND is_published = 1
     RETURNING ad_link_url, unlock_code`,
  )
    .bind(String(params.slug))
    .first<{ ad_link_url: string; unlock_code: string }>()
  if (!row) return error(404, 'Item tidak ditemukan.')

  const target = row.ad_link_url || new URL(`/c/${row.unlock_code}`, request.url).toString()
  return new Response(null, { status: 302, headers: { Location: target, 'Cache-Control': 'no-store' } })
}
