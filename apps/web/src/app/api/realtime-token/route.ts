import { fail, ok } from "@/lib/http";
import { createServerSupabase } from "@/lib/supabase";

export async function GET() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return fail("UNAUTHORIZED", "Sesi tidak ditemukan", 401);
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token || !session.expires_at) {
    return fail("UNAUTHORIZED", "Token realtime tidak tersedia", 401);
  }

  return ok(
    {
      accessToken: session.access_token,
      expiresAt: session.expires_at,
    },
    200,
    { "Cache-Control": "no-store" },
  );
}
