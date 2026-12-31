import { registerSchema } from "@/features/auth/schemas";
import { fail, getClientIp, ok, sha256Hex, verifyOrigin } from "@/lib/http";
import { consumeRateLimit } from "@/lib/rate-limit";
import { createServerSupabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    if (!verifyOrigin(req)) {
      return fail("UNAUTHORIZED", "Asal permintaan tidak valid.", 401);
    }

    const parsed = registerSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return fail(
        "VALIDATION",
        parsed.error.issues[0]?.message ?? "Periksa kembali data pendaftaran Anda.",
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
        "Terlalu banyak percobaan pendaftaran. Tunggu beberapa menit lalu coba lagi.",
        429,
      );
    }

    const supabase = await createServerSupabase();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          full_name: parsed.data.fullName,
        },
      },
    });

    if (error || !data.user) {
      const msg = error?.message?.toLowerCase() ?? "";
      if (msg.includes("already registered") || msg.includes("already exists")) {
        return fail(
          "VALIDATION",
          "Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.",
          422,
        );
      }
      return fail(
        "VALIDATION",
        "Pendaftaran gagal. Periksa format email atau gunakan email lain.",
        422,
      );
    }

    const needsEmailConfirmation = !data.session;

    return ok(
      {
        userId: data.user.id,
        email: data.user.email,
        needsEmailConfirmation,
        message: needsEmailConfirmation
          ? "Akun berhasil dibuat. Periksa kotak masuk email Anda untuk konfirmasi sebelum masuk."
          : "Akun berhasil dibuat. Mengarahkan ke dashboard...",
      },
      201,
    );
  } catch {
    return fail(
      "INTERNAL",
      "Layanan pendaftaran sedang bermasalah. Periksa konfigurasi Supabase lalu coba lagi.",
      500,
    );
  }
}
