-- =============================================================
-- Phase 1: IP-based rate limiting storage
-- Run once in the Supabase SQL Editor. Safe to re-run.
--
-- Stores an HMAC hash of the client IP (never the raw IP) per attempt.
-- RLS is enabled with NO policies: only the service-role key (used by the
-- server) can read or write this table; the public anon key cannot.
-- =============================================================

CREATE TABLE IF NOT EXISTS rate_limit_hits (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scope      TEXT NOT NULL CHECK (scope IN ('contact', 'booking')),
  key_hash   TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS rate_limit_hits_lookup_idx
  ON rate_limit_hits (scope, key_hash, created_at DESC);

ALTER TABLE rate_limit_hits ENABLE ROW LEVEL SECURITY;
