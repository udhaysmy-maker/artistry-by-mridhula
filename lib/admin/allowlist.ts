/**
 * Admin email allowlist (pure helpers — safe to import from proxy.ts, server
 * code and tests; no cookies/next imports).
 *
 * Configured through the ADMIN_EMAILS environment variable: a comma- or
 * whitespace-separated list. Matching is case-insensitive.
 *
 * Fails CLOSED: if ADMIN_EMAILS is unset or empty, nobody is an admin.
 */

export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(/[\s,;]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const allowed = getAdminEmails();
  if (allowed.length === 0) return false;
  return allowed.includes(email.trim().toLowerCase());
}

interface AdminCandidate {
  email?: string | null;
  email_confirmed_at?: string | null;
}

/**
 * A Supabase user is an authorised admin only when their email is on the
 * allowlist AND the email address has been confirmed. The confirmation check
 * stops someone from self-registering with an allowlisted address on a project
 * that has open signups with email confirmation disabled.
 */
export function isAuthorisedAdmin(user: AdminCandidate | null | undefined): boolean {
  if (!user) return false;
  if (!user.email_confirmed_at) return false;
  return isAdminEmail(user.email);
}
