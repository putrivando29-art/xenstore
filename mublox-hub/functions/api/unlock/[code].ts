import { hasGate, isAdmin } from '../../../server/auth'
import type { Env } from '../../../server/env'
import { error, json } from '../../../server/http'
import { getSettings } from '../../../server/settings'
import type { UnlockData } from '../../../shared/types'

type Row = UnlockData & { id: number; ad_link_url: string; require_ad_referrer: number }

export const onRequestGet: PagesFunction<Env, 'code'> = async ({ env, params, request }) => {
  const code = String(params.code)
  const row = await env.DB.prepare(
    `SELECT id, type, title, slug, game_or_platform, version, status, script_content, download_url, install_notes,
            ad_link_url, require_ad_referrer
     FROM items WHERE unlock_code = ? AND is_published = 1`,
  )
    .bind(code)
    .first<Row>()
  if (!row) return error(404, 'Halaman ini tidak tersedia. Link mungkin sudah diganti.')

  // Cek referrer hanya berlaku bila item memang memakai ad-link.
  const settings = await getSettings(env.DB)
  const gated = row.ad_link_url !== '' && (row.require_ad_referrer === 1 || settings.require_ad_referrer)
  if (gated && !(await hasGate(request, env, code)) && !(await isAdmin(request, env))) {
    return json({ error: 'Buka halaman ini lewat tombol GET di katalog dan selesaikan link iklannya.', slug: row.slug }, 403)
  }

  await env.DB.prepare('UPDATE items SET unlock_count = unlock_count + 1 WHERE id = ?').bind(row.id).run()

  const base = {
    type: row.type,
    title: row.title,
    slug: row.slug,
    game_or_platform: row.game_or_platform,
    version: row.version,
    status: row.status,
  }
  const data: UnlockData =
    row.type === 'script'
      ? { ...base, script_content: row.script_content }
      : { ...base, download_url: row.download_url, install_notes: row.install_notes }
  return json({ item: data }, 200, { 'X-Robots-Tag': 'noindex, nofollow' })
}
