import { z } from "zod";
import { fail, ok } from "@/lib/http";
import { createServerSupabase, requireUser } from "@/lib/supabase";

const idSchema = z.string().uuid();

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireUser();
  if (!user) {
    return fail("UNAUTHORIZED", "Silakan login terlebih dahulu", 401);
  }

  const { id } = await context.params;
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return fail("VALIDATION", "ID perangkat tidak valid", 422);
  }

  const supabase = await createServerSupabase();

  const { data: device } = await supabase
    .from("devices")
    .select("id")
    .eq("id", parsedId.data)
    .maybeSingle();

  if (!device) {
    return fail("NOT_FOUND", "Perangkat tidak ditemukan", 404);
  }

  const [lastOnRes, lastOffRes] = await Promise.all([
    supabase
      .from("activity_logs")
      .select("occurred_at")
      .eq("device_id", parsedId.data)
      .eq("event_type", "ALARM_ON")
      .order("occurred_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("activity_logs")
      .select("occurred_at, duration_seconds")
      .eq("device_id", parsedId.data)
      .eq("event_type", "ALARM_OFF")
      .order("occurred_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (lastOnRes.error || lastOffRes.error) {
    return fail("INTERNAL", "Gagal memuat ringkasan alarm", 500);
  }

  return ok({
    lastAlarmAt: lastOnRes.data?.occurred_at ?? null,
    lastAlarmOffAt: lastOffRes.data?.occurred_at ?? null,
    lastDurationSeconds: lastOffRes.data?.duration_seconds ?? null,
  });
}
