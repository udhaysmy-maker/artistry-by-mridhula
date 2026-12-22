-- =============================================================
-- Phase 3: Lead management
-- Run once in the Supabase SQL Editor (project: production).
--
-- IDEMPOTENT / SAFE TO RE-RUN: every statement uses IF NOT EXISTS,
-- existence checks, or dynamic lookups. Re-running changes nothing.
-- It never modifies or deletes existing rows (existing contact
-- enquiries stay status = 'new'; existing leads get source = 'website').
--
-- What it does
--   1. contact_messages : + status, admin_notes, lead_source, updated_at
--   2. bookings         : + admin_notes, lead_source, updated_at
--                         (the existing status column and its allowed
--                          values pending/confirmed/completed/cancelled
--                          are NOT changed; bookings.notes stays the
--                          customer-written note)
--   3. SECURITY: drops every INSERT policy on contact_messages and bookings.
--      Leads are inserted only by the server (service-role key, which
--      bypasses RLS) after Turnstile + validation + rate limiting. A public
--      INSERT policy let anyone with the public anon key write rows directly
--      and bypass all of that. SELECT/UPDATE/DELETE stay denied to the public.
-- =============================================================

-- ─── 1. contact_messages ──────────────────────────────────────
ALTER TABLE contact_messages
  ADD COLUMN IF NOT EXISTS status      TEXT        NOT NULL DEFAULT 'new',
  ADD COLUMN IF NOT EXISTS admin_notes TEXT,
  ADD COLUMN IF NOT EXISTS lead_source TEXT        NOT NULL DEFAULT 'website',
  ADD COLUMN IF NOT EXISTS updated_at  TIMESTAMPTZ;

-- ─── 2. bookings ──────────────────────────────────────────────
ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS admin_notes TEXT,
  ADD COLUMN IF NOT EXISTS lead_source TEXT        NOT NULL DEFAULT 'website',
  ADD COLUMN IF NOT EXISTS updated_at  TIMESTAMPTZ;

-- ─── Constraints (added only if missing) ──────────────────────
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'contact_messages_status_check') THEN
    ALTER TABLE contact_messages ADD CONSTRAINT contact_messages_status_check
      CHECK (status IN ('new', 'contacted', 'follow_up', 'converted', 'not_interested'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'contact_messages_lead_source_check') THEN
    ALTER TABLE contact_messages ADD CONSTRAINT contact_messages_lead_source_check
      CHECK (lead_source IN ('website', 'instagram', 'google', 'whatsapp', 'referral', 'other'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'contact_messages_admin_notes_len') THEN
    ALTER TABLE contact_messages ADD CONSTRAINT contact_messages_admin_notes_len
      CHECK (admin_notes IS NULL OR char_length(admin_notes) <= 5000);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bookings_lead_source_check') THEN
    ALTER TABLE bookings ADD CONSTRAINT bookings_lead_source_check
      CHECK (lead_source IN ('website', 'instagram', 'google', 'whatsapp', 'referral', 'other'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bookings_admin_notes_len') THEN
    ALTER TABLE bookings ADD CONSTRAINT bookings_admin_notes_len
      CHECK (admin_notes IS NULL OR char_length(admin_notes) <= 5000);
  END IF;
END
$$;

-- ─── Indexes ──────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS contact_messages_status_idx     ON contact_messages (status);
CREATE INDEX IF NOT EXISTS contact_messages_created_at_idx ON contact_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS bookings_event_date_idx         ON bookings (event_date);

-- ─── 3. SECURITY: remove public INSERT access ─────────────────
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings         ENABLE ROW LEVEL SECURITY;

-- Known names from sql/schema.sql ...
DROP POLICY IF EXISTS "Public insert messages" ON contact_messages;
DROP POLICY IF EXISTS "Public insert bookings" ON bookings;

-- ... and any other INSERT-only policy that may exist under a different name
-- (the live policy names cannot be read through the API, so look them up).
-- Policies of type ALL (the service-role ones) are not touched.
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('contact_messages', 'bookings')
      AND cmd = 'INSERT'
  LOOP
    EXECUTE format('DROP POLICY %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
    RAISE NOTICE 'Dropped INSERT policy "%" on %', r.policyname, r.tablename;
  END LOOP;
END
$$;

-- ─── Verify (run these after; expected results in comments) ───
-- Remaining policies: only the "Service role full ..." ones, cmd = ALL
--   SELECT tablename, policyname, cmd FROM pg_policies
--   WHERE schemaname = 'public' AND tablename IN ('contact_messages', 'bookings');
-- New columns present:
--   SELECT table_name, column_name FROM information_schema.columns
--   WHERE table_schema = 'public' AND table_name IN ('contact_messages', 'bookings')
--     AND column_name IN ('status', 'admin_notes', 'lead_source', 'updated_at');
