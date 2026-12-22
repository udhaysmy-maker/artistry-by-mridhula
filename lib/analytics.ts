/**
 * GA4 event helpers (client-side only).
 *
 * Rules enforced here for every event:
 *  - Uses the single gtag installed by components/analytics/GoogleAnalytics.tsx
 *    (no second install). If GA is not configured/blocked this is a silent no-op.
 *  - Never throws: tracking can never block or break a form or a link.
 *  - Never fires on admin/login pages.
 *  - De-duplicates the same event fired again within a short window
 *    (double-clicks, accidental re-triggers).
 *  - Parameters must be non-personal, fixed-vocabulary values only. NEVER pass
 *    names, emails, phone numbers, messages, venues, tokens or database data.
 *
 * Events (GA4 recommended names where one exists):
 *   generate_lead     recommended  successful contact enquiry
 *   booking_request   CUSTOM       successful booking request
 *   contact_whatsapp  CUSTOM       click on a WhatsApp contact link
 *   contact_phone     CUSTOM       click on a tel: link
 */

export type AnalyticsEventName =
  | "generate_lead"
  | "booking_request"
  | "contact_whatsapp"
  | "contact_phone";

type SafeParams = Record<string, string | number | boolean>;

/** Paths that must never be tracked (admin area and its sign-in page). */
const EXCLUDED_PATH = /^\/(admin|login)(\/|$)/;

export function isTrackingExcluded(pathname?: string): boolean {
  const path = pathname ?? (typeof window !== "undefined" ? window.location.pathname : "");
  return EXCLUDED_PATH.test(path);
}

type GtagWindow = Window & { gtag?: (...args: unknown[]) => void };

const lastFired = new Map<string, number>();
const DEFAULT_DEDUPE_MS = 2000;

export function trackEvent(
  name: AnalyticsEventName,
  params: SafeParams = {},
  options: { dedupeMs?: number; beacon?: boolean } = {},
): void {
  try {
    if (typeof window === "undefined") return;
    const gtag = (window as GtagWindow).gtag;
    if (typeof gtag !== "function") return; // GA not installed (no ID / blocked)
    if (isTrackingExcluded()) return;

    const now = Date.now();
    const last = lastFired.get(name);
    if (last !== undefined && now - last < (options.dedupeMs ?? DEFAULT_DEDUPE_MS)) return;
    lastFired.set(name, now);

    gtag("event", name, options.beacon ? { ...params, transport_type: "beacon" } : params);
  } catch {
    /* analytics must never affect the page */
  }
}

/** Returns `value` only if it is one of the fixed allowed options (never free text). */
export function allowlisted<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | undefined {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined;
}
