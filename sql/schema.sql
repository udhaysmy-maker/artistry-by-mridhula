-- =============================================================
-- Artistry by Mridhula — Full Database Schema
-- Run in Supabase SQL Editor (project: your project)
-- Safe to re-run — all statements are idempotent.
-- =============================================================

-- ─── EXTENSION ────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- ─── TABLES ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS blogs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title        TEXT NOT NULL,
  slug         TEXT NOT NULL UNIQUE,
  excerpt      TEXT,
  content      TEXT NOT NULL,
  cover_image  TEXT,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gallery_items (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title      TEXT NOT NULL,
  image_url  TEXT NOT NULL,
  category   TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  description   TEXT,
  image_url     TEXT,
  affiliate_url TEXT,
  category      TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL,
  email      TEXT NOT NULL,
  event_date DATE,
  service    TEXT,
  message    TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Lead management (Phase 3; see add_lead_management.sql)
  status      TEXT NOT NULL DEFAULT 'new'
                CONSTRAINT contact_messages_status_check
                CHECK (status IN ('new', 'contacted', 'follow_up', 'converted', 'not_interested')),
  admin_notes TEXT
                CONSTRAINT contact_messages_admin_notes_len
                CHECK (admin_notes IS NULL OR char_length(admin_notes) <= 5000),
  lead_source TEXT NOT NULL DEFAULT 'website'
                CONSTRAINT contact_messages_lead_source_check
                CHECK (lead_source IN ('website', 'instagram', 'google', 'whatsapp', 'referral', 'other')),
  updated_at  TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS bookings (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL,
  event_date DATE,
  event_type TEXT,
  location   TEXT,
  notes      TEXT,
  status     TEXT NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Lead management (Phase 3; "notes" above is the CUSTOMER's note, admin_notes is internal)
  admin_notes TEXT
                CONSTRAINT bookings_admin_notes_len
                CHECK (admin_notes IS NULL OR char_length(admin_notes) <= 5000),
  lead_source TEXT NOT NULL DEFAULT 'website'
                CONSTRAINT bookings_lead_source_check
                CHECK (lead_source IN ('website', 'instagram', 'google', 'whatsapp', 'referral', 'other')),
  updated_at  TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- IP rate-limit hits (HMAC-hashed IPs; service-role access only — see add_rate_limit_hits.sql)
CREATE TABLE IF NOT EXISTS rate_limit_hits (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scope      TEXT NOT NULL CHECK (scope IN ('contact', 'booking')),
  key_hash   TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS rate_limit_hits_lookup_idx
  ON rate_limit_hits (scope, key_hash, created_at DESC);
ALTER TABLE rate_limit_hits ENABLE ROW LEVEL SECURITY;

-- Seed default settings (idempotent — skips rows that already exist)
INSERT INTO settings (key, value) VALUES
  ('business_name', 'Artistry by Mridhula'),
  ('owner_name',    'Mridhula'),
  ('phone',         ''),
  ('whatsapp',      ''),
  ('email',         ''),
  ('address',       'Chennai, Tamil Nadu'),
  ('instagram_url', ''),
  ('facebook_url',  ''),
  ('youtube_url',   '')
ON CONFLICT (key) DO NOTHING;


-- ─── INDEXES ──────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS blogs_published_at_idx  ON blogs (published_at DESC);
CREATE INDEX IF NOT EXISTS blogs_slug_idx           ON blogs (slug);
CREATE INDEX IF NOT EXISTS gallery_items_cat_idx   ON gallery_items (category);
CREATE INDEX IF NOT EXISTS bookings_status_idx     ON bookings (status);
CREATE INDEX IF NOT EXISTS bookings_created_at_idx ON bookings (created_at DESC);
CREATE INDEX IF NOT EXISTS bookings_event_date_idx ON bookings (event_date);
CREATE INDEX IF NOT EXISTS contact_messages_status_idx     ON contact_messages (status);
CREATE INDEX IF NOT EXISTS contact_messages_created_at_idx ON contact_messages (created_at DESC);


-- ─── ROW LEVEL SECURITY ───────────────────────────────────────
ALTER TABLE blogs            ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_items    ENABLE ROW LEVEL SECURITY;
ALTER TABLE products         ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings         ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings         ENABLE ROW LEVEL SECURITY;

-- Drop existing policies before re-creating (idempotent)
DROP POLICY IF EXISTS "Public read blogs"           ON blogs;
DROP POLICY IF EXISTS "Service role full blogs"     ON blogs;
DROP POLICY IF EXISTS "Public read gallery"         ON gallery_items;
DROP POLICY IF EXISTS "Service role full gallery"   ON gallery_items;
DROP POLICY IF EXISTS "Public read products"        ON products;
DROP POLICY IF EXISTS "Service role full products"  ON products;
DROP POLICY IF EXISTS "Service role full messages"  ON contact_messages;
DROP POLICY IF EXISTS "Public insert messages"      ON contact_messages;
DROP POLICY IF EXISTS "Service role full bookings"  ON bookings;
DROP POLICY IF EXISTS "Public insert bookings"      ON bookings;
DROP POLICY IF EXISTS "Public read settings"        ON settings;
DROP POLICY IF EXISTS "Service role full settings"  ON settings;

-- BLOGS: public read, service-role write
CREATE POLICY "Public read blogs"
  ON blogs FOR SELECT
  USING (true);

CREATE POLICY "Service role full blogs"
  ON blogs FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- GALLERY: public read, service-role write
CREATE POLICY "Public read gallery"
  ON gallery_items FOR SELECT
  USING (true);

CREATE POLICY "Service role full gallery"
  ON gallery_items FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- PRODUCTS: public read, service-role write
CREATE POLICY "Public read products"
  ON products FOR SELECT
  USING (true);

CREATE POLICY "Service role full products"
  ON products FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- CONTACT MESSAGES: service-role only. Leads are inserted by the server (service
-- role, bypasses RLS) after Turnstile/validation/rate limiting — there is
-- deliberately NO public INSERT policy (it would let anyone with the anon key
-- bypass those checks).
CREATE POLICY "Service role full messages"
  ON contact_messages FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- BOOKINGS: service-role only (no public INSERT policy — see above)
CREATE POLICY "Service role full bookings"
  ON bookings FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- SETTINGS: public read, service-role write
CREATE POLICY "Public read settings"
  ON settings FOR SELECT
  USING (true);

CREATE POLICY "Service role full settings"
  ON settings FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');


-- ─── STORAGE (manual steps) ───────────────────────────────────
-- Do these once in the Supabase Dashboard → Storage:
--   1. Create bucket named "gallery"    → set to Public
--   2. Create bucket named "blog-images" → set to Public
-- The service role key used by the server has full access by default.
-- No additional storage policies are needed.
