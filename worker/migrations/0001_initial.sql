PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS gifts (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('proposal','love','family','christmas')),
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','revoked')),
  edit_token_hash TEXT NOT NULL,
  share_token_hash TEXT,
  draft_json TEXT NOT NULL DEFAULT '{}',
  current_version INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  published_at TEXT
);
CREATE TABLE IF NOT EXISTS gift_versions (
  gift_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  payload_json TEXT NOT NULL,
  published_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (gift_id, version),
  FOREIGN KEY (gift_id) REFERENCES gifts(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS gift_assets (
  asset_id TEXT PRIMARY KEY,
  gift_id TEXT NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL,
  file_name TEXT NOT NULL,
  byte_size INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (gift_id) REFERENCES gifts(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_gifts_share_token ON gifts(share_token_hash);
CREATE INDEX IF NOT EXISTS idx_gift_assets_gift ON gift_assets(gift_id);
