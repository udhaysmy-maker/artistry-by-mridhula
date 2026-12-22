import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClientFromCookies } from "@/lib/supabase/ssr";
import { isAuthorisedAdmin } from "./allowlist";

/**
 * Single source of truth for server-side admin authorisation.
 *
 * Returns the Supabase user only when the session is valid, the email is
 * confirmed and it is on the ADMIN_EMAILS allowlist. Returns null otherwise.
 * Never throws.
 *
 * Use this in API route handlers (respond 401/403 on null). Use
 * requireAdmin() in server components and server actions.
 *
 * NOTE: this file intentionally has no "use server" directive. Exporting these
 * helpers from a "use server" file would expose them as client-invokable
 * server actions.
 */
export async function getAdminUser(): Promise<User | null> {
  try {
    const cookieStore = await cookies();
    const supabase = createSupabaseServerClientFromCookies(cookieStore);
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;
    return isAuthorisedAdmin(user) ? user : null;
  } catch {
    // AuthApiError (e.g. invalid refresh token) — treat as unauthenticated.
    return null;
  }
}

/** Redirects to the login page unless the caller is an authorised admin. */
export async function requireAdmin(): Promise<User> {
  const user = await getAdminUser();
  if (!user) redirect("/login");
  return user;
}
