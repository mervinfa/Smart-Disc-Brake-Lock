import { sendCommandSchema } from "@smart-disc-lock/shared";
import { z } from "zod";
import { fail, ok, verifyOrigin } from "@/lib/http";
import { createServerSupabase, requireUser } from "@/lib/supabase";

const idSchema = z.string().uuid();

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!verifyOrigin(req)) {
    return fail("UNAUTHORIZED", "Asal permintaan tidak valid", 401);
  }

  const user = await requireUser();
  if (!user) {
    return fail("UNAUTHORIZED", "Silakan login terlebih dahulu", 401);
  }
  const supabase = await createServerSupabase();

  const { id } = await context.params;
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return fail("VALIDATION", "ID perangkat tidak valid", 422);
  }

  const parsedBody = sendCommandSchema.safeParse(await req.json().catch(() => null));
  if (!parsedBody.success) {
    return fail("VALIDATION", "Perintah perangkat tidak valid", 422);
  }

  const { error } = await supabase.rpc("send_device_command", {
    p_device_id: parsedId.data,
    p_command: parsedBody.data.command,
  });

  if (error) {
    if (error.message.includes("RATE_LIMITED")) {
      return fail("RATE_LIMITED", "Terlalu banyak perintah dalam 1 menit", 429);
    }
    if (error.message.includes("NOT_FOUND")) {
      return fail("NOT_FOUND", "Perangkat tidak ditemukan", 404);
    }
    return fail("INTERNAL", "Gagal mengirim perintah ke perangkat", 500);
  }

  return ok({ queued: true, command: parsedBody.data.command });
}
