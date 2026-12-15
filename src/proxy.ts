import { NextResponse, type NextRequest } from "next/server";
import { session } from "./lib/session";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const client = session({
    getAll: () => request.cookies.getAll(),
    setAll(changes) {
      for (const { name, value } of changes) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of changes)
        response.cookies.set(name, value, options);
    },
  });
  await client.auth.getUser();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = {
  matcher: ["/items/:path*", "/home", "/setup", "/login"],
};
