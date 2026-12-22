/**
 * Validates the post-login `next` redirect target.
 *
 * Only same-origin paths under /admin are allowed. Anything else (external
 * URLs, protocol-relative `//host`, backslash tricks, control characters,
 * encoded traversal, non-strings) falls back to /admin.
 */

const DEFAULT_REDIRECT = "/admin";

export function safeAdminRedirect(value: unknown): string {
  if (typeof value !== "string") return DEFAULT_REDIRECT;
  if (value.length === 0 || value.length > 512) return DEFAULT_REDIRECT;

  // Must be a rooted path, and never protocol-relative (//host) or contain
  // backslashes (browsers treat "\" like "/").
  if (!value.startsWith("/") || value.startsWith("//")) return DEFAULT_REDIRECT;
  if (value.includes("\\")) return DEFAULT_REDIRECT;

  // No control characters / whitespace tricks.
  if (/[\u0000-\u001f\u007f\s]/.test(value)) return DEFAULT_REDIRECT;

  let parsed: URL;
  try {
    // Resolve against a sentinel origin; a same-origin path must keep it.
    parsed = new URL(value, "http://internal.invalid");
  } catch {
    return DEFAULT_REDIRECT;
  }
  if (parsed.origin !== "http://internal.invalid") return DEFAULT_REDIRECT;

  // Reject encoded slash / backslash / dot tricks in the path.
  if (/%2f|%5c|%2e/i.test(parsed.pathname)) return DEFAULT_REDIRECT;

  const path = parsed.pathname;
  if (path !== "/admin" && !path.startsWith("/admin/")) return DEFAULT_REDIRECT;

  return `${path}${parsed.search}`;
}
