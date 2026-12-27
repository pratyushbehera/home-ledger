// Vercel's default 4.5 MB ceiling is below the private bucket's 5 MiB limit.
export function uploadMiB(
  vercel = process.env.VERCEL,
  large = process.env.VERCEL_SUPPORT_LARGE_REQUEST_BODY,
) {
  return vercel === "1" && large !== "1" ? 4 : 5;
}
