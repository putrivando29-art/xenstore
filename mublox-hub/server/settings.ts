import type { Settings } from '../shared/types'

export async function getSettings(db: D1Database): Promise<Settings> {
  const { results } = await db.prepare('SELECT key, value FROM settings').all<{ key: string; value: string }>()
  const map = new Map(results.map((r) => [r.key, r.value]))
  return {
    brand_name: map.get('brand_name') || 'MUBLOX HUB',
    discord_url: map.get('discord_url') ?? '',
    require_ad_referrer: map.get('require_ad_referrer') === '1',
    allowed_referrers: map.get('allowed_referrers') ?? '',
  }
}

export function referrerAllowed(referrer: string | null, allowed: string): boolean {
  if (!referrer) return false
  let host: string
  try {
    host = new URL(referrer).hostname.toLowerCase()
  } catch {
    return false
  }
  return allowed
    .split(/[\s,]+/)
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean)
    .some((d) => host === d || host.endsWith(`.${d}`))
}
