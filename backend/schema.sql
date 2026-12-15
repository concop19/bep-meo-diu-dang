-- =============================================================================
-- Bếp Mèo Dịu Dàng — Cloudflare D1 (SQLite) Production Schema (Sprint 5)
-- Tables: users, saves, voucher_claims, payments, analytics_events
-- =============================================================================

PRAGMA foreign_keys = ON;

-- 1. Users (Guest accounts & Email accounts, with server-authoritative paid Bell ledger)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  auth_type TEXT NOT NULL DEFAULT 'guest' CHECK (auth_type IN ('guest', 'email', 'google')),
  email TEXT UNIQUE,
  password_hash TEXT,
  display_name TEXT NOT NULL DEFAULT 'Chủ quán',
  device_id TEXT,
  bell_balance INTEGER NOT NULL DEFAULT 0 CHECK (bell_balance >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  last_login_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_users_device_id ON users(device_id);
CREATE INDEX IF NOT EXISTS idx_users_auth_type ON users(auth_type);

-- 2. Cloud Saves (1 active save blob per user, strictly < 64KB, anti-cheat snapshots)
CREATE TABLE IF NOT EXISTS saves (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1,
  revision INTEGER NOT NULL DEFAULT 1,
  payload_json TEXT NOT NULL,
  payload_bytes INTEGER NOT NULL CHECK (payload_bytes > 0 AND payload_bytes < 65536),
  checksum_sha256 TEXT NOT NULL,
  fish_snapshot INTEGER NOT NULL DEFAULT 0 CHECK (fish_snapshot >= 0),
  bell_snapshot INTEGER NOT NULL DEFAULT 0 CHECK (bell_snapshot >= 0),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 3. Golden Hour Voucher Claims (Server UTC+7 verified, max 1 per slot per VN day)
CREATE TABLE IF NOT EXISTS voucher_claims (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  claim_date_vn TEXT NOT NULL,
  slot_id TEXT NOT NULL CHECK (slot_id IN ('morning', 'lunch', 'dinner', 'anytime')),
  voucher_code TEXT NOT NULL,
  target TEXT NOT NULL CHECK (target IN ('market', 'shop', 'draw')),
  discount_pct REAL NOT NULL CHECK (discount_pct > 0 AND discount_pct <= 0.5),
  claimed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  expires_at TEXT NOT NULL,
  UNIQUE (user_id, claim_date_vn, slot_id)
);

CREATE INDEX IF NOT EXISTS idx_voucher_claims_user_date ON voucher_claims(user_id, claim_date_vn);

-- 4. Payments (VietQR via PayOS/SePay & PayPal Orders v2, idempotent Bell crediting)
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  order_code TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('payos', 'sepay', 'paypal')),
  provider_tx_id TEXT UNIQUE,
  pack_id TEXT NOT NULL,
  bells_amount INTEGER NOT NULL CHECK (bells_amount > 0),
  currency TEXT NOT NULL CHECK (currency IN ('VND', 'USD')),
  amount_minor INTEGER NOT NULL CHECK (amount_minor > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'expired', 'refunded')),
  credited_at TEXT,
  raw_payload TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_payments_user_status ON payments(user_id, status);
CREATE INDEX IF NOT EXISTS idx_payments_order_code ON payments(order_code);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at);

-- 5. Analytics Events (FTUE 90s funnel, Day-1/Day-7 retention, gameplay telemetry)
CREATE TABLE IF NOT EXISTS analytics_events (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  session_id TEXT,
  event_name TEXT NOT NULL,
  event_props TEXT NOT NULL DEFAULT '{}',
  app_version TEXT,
  platform TEXT,
  lang TEXT,
  client_ts TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_analytics_event_time ON analytics_events(event_name, created_at);
CREATE INDEX IF NOT EXISTS idx_analytics_user_time ON analytics_events(user_id, created_at);
