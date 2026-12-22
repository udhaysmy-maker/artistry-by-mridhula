/**
 * Server-side Cloudflare Turnstile verification (Siteverify).
 *
 * The token is NEVER trusted from the browser alone — every public lead
 * endpoint must call verifyTurnstile() before touching the database.
 *
 * Env:
 *   TURNSTILE_SECRET_KEY          required (server only)
 *   TURNSTILE_ALLOWED_HOSTNAMES   optional, comma-separated. When set, the
 *                                 hostname Cloudflare reports must match one.
 *
 * Fails CLOSED: if the secret is missing or Cloudflare cannot be reached,
 * the submission is rejected (never silently allowed).
 */

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048; // Cloudflare's documented maximum

export type TurnstileAction = "contact" | "booking";

export type TurnstileFailure =
  | "missing-token" // browser sent no/invalid token
  | "invalid" // Cloudflare rejected it (bad/expired/reused), or action/hostname mismatch
  | "not-configured" // TURNSTILE_SECRET_KEY missing on the server
  | "unavailable"; // Cloudflare unreachable / bad response

export type TurnstileResult = { ok: true } | { ok: false; reason: TurnstileFailure };

interface SiteverifyResponse {
  success: boolean;
  hostname?: string;
  action?: string;
  "error-codes"?: string[];
}

function allowedHostnames(): string[] {
  return (process.env.TURNSTILE_ALLOWED_HOSTNAMES ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}

export async function verifyTurnstile({
  token,
  action,
  remoteIp,
}: {
  token: unknown;
  action: TurnstileAction;
  remoteIp?: string | null;
}): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error("[turnstile] TURNSTILE_SECRET_KEY is not set — rejecting submission");
    return { ok: false, reason: "not-configured" };
  }

  if (typeof token !== "string" || token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    return { ok: false, reason: "missing-token" };
  }

  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);

  let data: SiteverifyResponse;
  try {
    const res = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error("[turnstile] siteverify HTTP", res.status);
      return { ok: false, reason: "unavailable" };
    }
    data = (await res.json()) as SiteverifyResponse;
  } catch (err) {
    console.error("[turnstile] siteverify request failed:", err instanceof Error ? err.message : err);
    return { ok: false, reason: "unavailable" };
  }

  if (data.success !== true) {
    console.warn("[turnstile] rejected:", (data["error-codes"] ?? []).join(","));
    return { ok: false, reason: "invalid" };
  }

  // The widget was rendered with a specific action; a token minted for another
  // form must not be accepted here.
  if (data.action !== action) {
    console.warn("[turnstile] action mismatch");
    return { ok: false, reason: "invalid" };
  }

  const hosts = allowedHostnames();
  if (hosts.length > 0 && !hosts.includes((data.hostname ?? "").toLowerCase())) {
    console.warn("[turnstile] hostname mismatch");
    return { ok: false, reason: "invalid" };
  }

  return { ok: true };
}

/** Maps a failure to a safe HTTP status + user-facing message (no internals). */
export function turnstileFailureResponse(reason: TurnstileFailure): {
  status: number;
  message: string;
} {
  switch (reason) {
    case "missing-token":
    case "invalid":
      return {
        status: 400,
        message: "Verification failed. Please complete the security check and try again.",
      };
    case "not-configured":
    case "unavailable":
    default:
      return {
        status: 503,
        message: "We couldn't verify your submission right now. Please try again shortly.",
      };
  }
}
