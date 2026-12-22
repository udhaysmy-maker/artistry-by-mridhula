import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAuthorisedAdmin } from "@/lib/admin/allowlist";

// NOTE: this proxy deliberately matches /admin/* only. Matching /api/admin/*
// would make Next buffer (and truncate at 10 MB) the multipart image uploads,
// so the admin API routes authorise themselves via getAdminUser().

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /login itself always passes through — avoids redirect loops
  if (pathname === "/login") return NextResponse.next();

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          // Write refreshed tokens to both request and response so they propagate
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // IMPORTANT: getUser() must run immediately after createServerClient.
  // It refreshes the session and writes new tokens via setAll above.
  let user = null;
  try {
    const { data, error } = await supabase.auth.getUser();
    if (!error) user = data.user;
  } catch {
    // AuthApiError (e.g. "Invalid Refresh Token: Refresh Token Not Found")
    // Treat as unauthenticated and clear stale cookies below.
  }

  // Authenticated is not enough: the user must be on the ADMIN_EMAILS
  // allowlist with a confirmed email (fails closed if ADMIN_EMAILS is unset).
  const authorised = isAuthorisedAdmin(user);

  if (!user || !authorised) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    if (user && !authorised) loginUrl.searchParams.set("error", "forbidden");
    const redirectResponse = NextResponse.redirect(loginUrl);

    // Clear stale Supabase auth cookies so the login page starts clean
    request.cookies.getAll().forEach(({ name }) => {
      if (name.startsWith("sb-")) {
        redirectResponse.cookies.delete(name);
      }
    });

    return redirectResponse;
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/admin/:path*"],
};
