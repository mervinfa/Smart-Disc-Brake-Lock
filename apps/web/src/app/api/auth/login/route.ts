import { loginSchema } from "@/features/auth/schemas";
import { fail, getClientIp, ok, sha256Hex, verifyOrigin } from "@/lib/http";
import { consumeRateLimit } from "@/lib/rate-limit";
import { createServerSupabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    if (!verifyOrigin(req)) {
      return fail("UNAUTHORIZED", "Asal permintaan tidak valid.", 401);
    }

    const parsed = loginSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return fail(
        "VALIDATION",
        parsed.error.issues[0]?.message ?? "Periksa kembali email dan kata sandi Anda.",
        422,
      );
    }

    const ip = getClientIp(req);
    const emailHash = await sha256Hex(parsed.data.email.toLowerCase());
    const ipStatus = await consumeRateLimit(`auth-ip:${ip}`, 10, 300);
    const emailStatus = await consumeRateLimit(`auth-email:${emailHash}`, 5, 300);
    if (ipStatus === "error" || emailStatus === "error") {
      return fail(
        "INTERNAL",
        "Gagal terhubung ke layanan keamanan Supabase. Periksa SUPABASE_SERVICE_ROLE_KEY di .env.local.",
        500,
      );
    }
    if (ipStatus === "limited" || emailStatus === "limited") {
      return fail(
        "RATE_LIMITED",
        "Terlalu banyak percobaan masuk. Tunggu beberapa menit lalu coba lagi.",
        429,
      );
    }

    const supabase = await createServerSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      const msg = error?.message?.toLowerCase() ?? "";
      if (msg.includes("email not confirmed")) {
        return fail(
          "UNAUTHORIZED",
          "Email Anda belum dikonfirmasi. Periksa kotak masuk email terlebih dahulu.",
          401,
        );
      }
      return fail(
        "UNAUTHORIZED",
        "Email atau kata sandi salah. Periksa kembali lalu coba lagi.",
        401,
      );
    }

    return ok({
      userId: data.user.id,
      email: data.user.email,
      message: "Berhasil masuk. Mengarahkan ke dashboard...",
    });
  } catch {
    return fail(
      "INTERNAL",
      "Layanan autentikasi sedang bermasalah. Periksa konfigurasi Supabase lalu coba lagi.",
      500,
    );
  }
}
