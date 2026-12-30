import { loginSchema } from "@/features/auth/schemas";
import { fail, getClientIp, ok, sha256Hex, verifyOrigin } from "@/lib/http";
import { consumeRateLimit } from "@/lib/rate-limit";
import { createServerSupabase } from "@/lib/supabase";

export async function POST(req: Request) {
  if (!verifyOrigin(req)) {
    return fail("UNAUTHORIZED", "Asal permintaan tidak valid", 401);
  }

  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return fail("VALIDATION", parsed.error.issues[0]?.message ?? "Data tidak valid", 422);
  }

  const ip = getClientIp(req);
  const emailHash = await sha256Hex(parsed.data.email.toLowerCase());
  const ipOk = await consumeRateLimit(`auth-ip:${ip}`, 10, 300);
  const emailOk = await consumeRateLimit(`auth-email:${emailHash}`, 5, 300);
  if (!ipOk || !emailOk) {
    return fail("RATE_LIMITED", "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.", 429);
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return fail("UNAUTHORIZED", "Email atau password salah", 401);
  }

  return ok({ userId: data.user.id, email: data.user.email });
}
