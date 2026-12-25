CREATE TABLE IF NOT EXISTS items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK (type IN ('script', 'executor')),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  game_or_platform TEXT NOT NULL DEFAULT '',
  version TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'working' CHECK (status IN ('working', 'updating', 'patched')),
  tags_json TEXT NOT NULL DEFAULT '[]',
  thumbnail_url TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  script_content TEXT NOT NULL DEFAULT '',
  download_url TEXT NOT NULL DEFAULT '',
  install_notes TEXT NOT NULL DEFAULT '',
  ad_link_url TEXT NOT NULL DEFAULT '',
  require_ad_referrer INTEGER NOT NULL DEFAULT 0,
  unlock_code TEXT NOT NULL UNIQUE,
  is_published INTEGER NOT NULL DEFAULT 0,
  views_count INTEGER NOT NULL DEFAULT 0,
  ad_clicks_count INTEGER NOT NULL DEFAULT 0,
  unlock_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_items_published ON items (is_published, updated_at);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT OR IGNORE INTO settings (key, value) VALUES
  ('brand_name', 'MUBLOX HUB'),
  ('discord_url', ''),
  ('require_ad_referrer', '0'),
  ('allowed_referrers', 'linkvertise.com, lootlabs.gg, loot-link.com, work.ink, rekonise.com');

/* Pembatas percobaan login admin per alamat IP. */
CREATE TABLE IF NOT EXISTS login_attempts (
  ip TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);

/* Foto thumbnail yang diunggah dari panel admin. Dibuat otomatis saat upload pertama. */
CREATE TABLE IF NOT EXISTS images (
  id TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  data BLOB NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);
