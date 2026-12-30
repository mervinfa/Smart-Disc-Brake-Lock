import { fail, ok, verifyOrigin } from "@/lib/http";
import { createServerSupabase } from "@/lib/supabase";

export async function POST(req: Request) {
  if (!verifyOrigin(req)) {
    return fail("UNAUTHORIZED", "Asal permintaan tidak valid", 401);
  }

  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  return ok({ signedOut: true });
}
