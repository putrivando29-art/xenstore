import type { AdminItem, ItemInput, PublicItem } from '../shared/types'
import { ITEM_STATUSES, slugify } from '../shared/types'
import { IMAGE_PATH } from './images'

/**
 * Daftar kolom eksplisit untuk endpoint publik. Jangan pakai SELECT * di sana:
 * script_content, download_url, ad_link_url, dan unlock_code tidak boleh keluar.
 */
export const PUBLIC_COLUMNS =
  'type, title, slug, game_or_platform, version, status, tags_json, thumbnail_url, description, views_count, updated_at'

export type Row = Record<string, unknown>

function parseTags(raw: unknown): string[] {
  try {
    const value: unknown = JSON.parse(String(raw))
    return Array.isArray(value) ? value.map(String) : []
  } catch {
    return []
  }
}

export function toPublic(row: Row): PublicItem {
  return {
    type: row.type as PublicItem['type'],
    title: String(row.title),
    slug: String(row.slug),
    game_or_platform: String(row.game_or_platform),
    version: String(row.version),
    status: row.status as PublicItem['status'],
    tags: parseTags(row.tags_json),
    thumbnail_url: String(row.thumbnail_url),
    description: String(row.description),
    views_count: Number(row.views_count),
    updated_at: String(row.updated_at),
  }
}

export function toAdmin(row: Row): AdminItem {
  const { tags_json, ...rest } = row
  return {
    ...(rest as unknown as AdminItem),
    tags: parseTags(tags_json),
    is_published: Boolean(row.is_published),
    require_ad_referrer: Boolean(row.require_ad_referrer),
  }
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export function parseItemInput(body: unknown): { data: ItemInput } | { error: string } {
  if (!body || typeof body !== 'object') return { error: 'Body tidak valid.' }
  const b = body as Record<string, unknown>
  const str = (key: string, max: number) => (typeof b[key] === 'string' ? (b[key] as string).trim().slice(0, max) : '')

  const type = str('type', 20)
  if (type !== 'script' && type !== 'executor') return { error: 'Tipe harus script atau executor.' }
  const title = str('title', 120)
  if (!title) return { error: 'Judul wajib diisi.' }
  const slug = slugify(str('slug', 120) || title)
  if (!slug) return { error: 'Slug harus mengandung huruf atau angka.' }
  const status = str('status', 20) as ItemInput['status']
  if (!ITEM_STATUSES.includes(status)) return { error: 'Status tidak valid.' }

  const urls = { thumbnail_url: str('thumbnail_url', 2000), download_url: str('download_url', 2000), ad_link_url: str('ad_link_url', 2000) }
  for (const [key, value] of Object.entries(urls)) {
    if (key === 'thumbnail_url' && IMAGE_PATH.test(value)) continue
    if (value && !isHttpUrl(value)) return { error: `${key} harus diawali http:// atau https://` }
  }

  const data: ItemInput = {
    type,
    title,
    slug,
    game_or_platform: str('game_or_platform', 120),
    version: str('version', 40),
    status,
    tags: Array.isArray(b.tags) ? [...new Set(b.tags.map((t) => String(t).trim().slice(0, 30)).filter(Boolean))].slice(0, 12) : [],
    ...urls,
    description: str('description', 20_000),
    notes: str('notes', 4000),
    // Script disimpan apa adanya (tanpa trim di tengah) sesuai tipe.
    script_content: type === 'script' && typeof b.script_content === 'string' ? b.script_content.slice(0, 500_000) : '',
    download_url: type === 'executor' ? urls.download_url : '',
    install_notes: type === 'executor' ? str('install_notes', 4000) : '',
    require_ad_referrer: b.require_ad_referrer === true,
    is_published: b.is_published === true,
  }

  if (data.is_published && type === 'script' && !data.script_content.trim()) return { error: 'Script yang dipublish wajib punya isi kode.' }
  if (data.is_published && type === 'executor' && !data.download_url) return { error: 'Executor yang dipublish wajib punya URL download.' }
  return { data }
}

export const WRITE_COLUMNS = [
  'type', 'title', 'slug', 'game_or_platform', 'version', 'status', 'tags_json', 'thumbnail_url', 'description', 'notes',
  'script_content', 'download_url', 'install_notes', 'ad_link_url', 'require_ad_referrer', 'is_published',
] as const

export function writeValues(d: ItemInput): (string | number)[] {
  const record: Record<string, string | number> = {
    ...(d as unknown as Record<string, string | number>),
    tags_json: JSON.stringify(d.tags),
    require_ad_referrer: d.require_ad_referrer ? 1 : 0,
    is_published: d.is_published ? 1 : 0,
  }
  return WRITE_COLUMNS.map((c) => record[c])
}

/** 12 karakter acak. Alfabet 32 simbol sehingga tidak ada bias modulo. */
export function newUnlockCode(): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz234567890'
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => alphabet[b % alphabet.length]).join('')
}
