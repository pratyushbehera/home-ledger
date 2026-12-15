import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";

export function session(cookies: CookieMethodsServer) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key)
    throw new Error("Configure local Supabase before signing in.");
  return createServerClient(url, key, {
    cookies,
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: url.startsWith("https:"),
    },
  });
}
