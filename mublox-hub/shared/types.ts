export type ItemType = 'script' | 'executor'
export type ItemStatus = 'working' | 'updating' | 'patched'

export const ITEM_STATUSES: ItemStatus[] = ['working', 'updating', 'patched']
export const PLATFORMS = ['Windows', 'Android', 'iOS', 'Mac'] as const

/** Metadata yang aman dikirim ke publik. Tidak memuat rahasia apa pun. */
export type PublicItem = {
  type: ItemType
  title: string
  slug: string
  game_or_platform: string
  version: string
  status: ItemStatus
  tags: string[]
  thumbnail_url: string
  description: string
  views_count: number
  updated_at: string
}

export type PublicItemDetail = PublicItem & {
  notes: string
  has_ad_link: boolean
  go_url: string
}

export type UnlockData = {
  type: ItemType
  title: string
  slug: string
  game_or_platform: string
  version: string
  status: ItemStatus
  script_content?: string
  download_url?: string
  install_notes?: string
}

export type ItemInput = {
  type: ItemType
  title: string
  slug: string
  game_or_platform: string
  version: string
  status: ItemStatus
  tags: string[]
  thumbnail_url: string
  description: string
  notes: string
  script_content: string
  download_url: string
  install_notes: string
  ad_link_url: string
  require_ad_referrer: boolean
  is_published: boolean
}

export type AdminItem = ItemInput & {
  id: number
  unlock_code: string
  views_count: number
  ad_clicks_count: number
  unlock_count: number
  created_at: string
  updated_at: string
}

export type Settings = {
  brand_name: string
  discord_url: string
  require_ad_referrer: boolean
  allowed_referrers: string
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '')
}
