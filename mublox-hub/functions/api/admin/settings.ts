import type { Env } from '../../../server/env'
import { error, json } from '../../../server/http'
import { isHttpUrl } from '../../../server/items'
import { getSettings } from '../../../server/settings'

export const onRequestGet: PagesFunction<Env> = async ({ env }) => json({ settings: await getSettings(env.DB) })

export const onRequestPut: PagesFunction<Env> = async ({ env, request }) => {
  const b = (await request.json().catch(() => null)) as Record<string, unknown> | null
  if (!b) return error(400, 'Body tidak valid.')
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  const brand = str(b.brand_name, 40)
  const discord = str(b.discord_url, 500)
  if (!brand) return error(400, 'Nama brand wajib diisi.')
  if (discord && !isHttpUrl(discord)) return error(400, 'Link Discord harus diawali https://')

  const entries = {
    brand_name: brand,
    discord_url: discord,
    require_ad_referrer: b.require_ad_referrer === true ? '1' : '0',
    allowed_referrers: str(b.allowed_referrers, 2000),
  }
  const stmt = env.DB.prepare('INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?2')
  await env.DB.batch(Object.entries(entries).map(([k, v]) => stmt.bind(k, v)))
  return json({ settings: await getSettings(env.DB) })
}
