import { z } from "zod";
const proof = z.object({
  method: z.literal("otp"),
  timestamp: z.number().int(),
});
export function recentOtp(amr: unknown, now = Math.floor(Date.now() / 1000)) {
  return (
    Array.isArray(amr) &&
    amr.some((entry) => {
      const check = proof.safeParse(entry);
      return (
        check.success &&
        check.data.timestamp <= now &&
        check.data.timestamp >= now - 600
      );
    })
  );
}
