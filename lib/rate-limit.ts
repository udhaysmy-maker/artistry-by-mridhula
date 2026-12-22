import { createHmac } from "crypto";
import { isIP } from "net";
import { createSupabaseServerClient } from "./supabase/server";

/**
 * Rate limiting for the public lead endpoints.
 *
 * Two independent layers (both Supabase-backed, so they work across
 * serverless instances without Redis):
 *
 *  1. checkRateLimit()    — counts saved leads per phone / email (existing).
 *  2. checkIpRateLimit()  — counts attempts per client IP (new), stored as an
 *                           HMAC hash in `rate_limit_hits`; raw IPs are never
 *                           persisted.
 *
 * FAILURE BEHAVIOUR (deliberate): if the rate-limit storage errors (network
 * blip, table missing, etc.) these checks FAIL OPEN and log loudly. Turnstile
 * (fail-closed) and the honeypot remain the primary spam gates; failing closed
 * here would let a database hiccup block every genuine enquiry.
 */

// ─── Client IP ─────────────────────────────────────────────────────────────

/**
 * Returns the client IP, or null when it can't be determined safely.
 *
 * On Vercel the platform overwrites `x-vercel-forwarded-for` / `x-real-ip`
 * with the connecting client's address, so they cannot be spoofed by the
 * caller. Outside Vercel we do NOT trust forwarded headers (anyone could set
 * them) — the IP layer is skipped and the other layers still apply. In local
 * development a fixed bucket is used so the limiter can be exercised.
 */
export function getClientIp(request: Request): string | null {
  if (process.env.VERCEL === "1") {
    const candidate =
      request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip")?.trim() ||
      "";
    return isIP(candidate) ? candidate : null;
  }
  if (process.env.NODE_ENV !== "production") return "dev-local";
  return null;
}

function hashKey(value: string): string {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "rate-limit";
  return createHmac("sha256", secret).update(value).digest("hex");
}

// ─── Layer 1: per phone / email (counts saved leads) ───────────────────────

interface RateLimitOptions {
  table: "contact_messages" | "bookings";
  field: string;
  value: string;
  maxPerHour: number;
}

export async function checkRateLimit({
  table,
  field,
  value,
  maxPerHour,
}: RateLimitOptions): Promise<{ limited: boolean }> {
  try {
    const supabase = createSupabaseServerClient();
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

    const { count, error } = await supabase
      .from(table)
      .select("id", { count: "exact", head: true })
      .eq(field as never, value)
      .gte("created_at", oneHourAgo);

    if (error) {
      console.error(`[rate-limit] ${table}.${field} check failed (failing open):`, error.message);
      return { limited: false };
    }
    return { limited: (count ?? 0) >= maxPerHour };
  } catch (err) {
    console.error("[rate-limit] check threw (failing open):", err instanceof Error ? err.message : err);
    return { limited: false };
  }
}

// ─── Layer 2: per client IP (counts attempts) ──────────────────────────────

export type IpRateLimitScope = "contact" | "booking";

export async function checkIpRateLimit({
  scope,
  ip,
  maxPerHour,
}: {
  scope: IpRateLimitScope;
  ip: string | null;
  maxPerHour: number;
}): Promise<{ limited: boolean }> {
  if (!ip) return { limited: false };

  try {
    const supabase = createSupabaseServerClient();
    const keyHash = hashKey(ip);
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

    const { count, error } = await supabase
      .from("rate_limit_hits")
      .select("id", { count: "exact", head: true })
      .eq("scope", scope)
      .eq("key_hash", keyHash)
      .gte("created_at", oneHourAgo);

    if (error) {
      console.error(
        "[rate-limit] IP check failed (failing open) — has sql/add_rate_limit_hits.sql been run?",
        error.message,
      );
      return { limited: false };
    }

    if ((count ?? 0) >= maxPerHour) return { limited: true };

    const { error: insertError } = await supabase
      .from("rate_limit_hits")
      .insert({ scope, key_hash: keyHash });
    if (insertError) {
      console.error("[rate-limit] IP hit insert failed:", insertError.message);
    }

    // Opportunistic cleanup (~2% of requests) keeps the table small.
    if (Math.random() < 0.02) {
      const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      await supabase.from("rate_limit_hits").delete().lt("created_at", dayAgo);
    }

    return { limited: false };
  } catch (err) {
    console.error("[rate-limit] IP check threw (failing open):", err instanceof Error ? err.message : err);
    return { limited: false };
  }
}
