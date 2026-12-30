import { registerDeviceSchema } from "@smart-disc-lock/shared";
import { fail, ok, verifyOrigin } from "@/lib/http";
import { createServerSupabase, requireUser } from "@/lib/supabase";
import { DEVICE_COLUMNS, type DeviceRow } from "@/lib/types";

export async function GET() {
  const user = await requireUser();
  if (!user) {
    return fail("UNAUTHORIZED", "Silakan login terlebih dahulu", 401);
  }
  const supabase = await createServerSupabase();

  const { data, error } = await supabase
    .from("devices")
    .select(DEVICE_COLUMNS)
    .order("updated_at", { ascending: false });

  if (error) {
    return fail("INTERNAL", "Gagal memuat daftar perangkat", 500);
  }

  return ok((data ?? []) as DeviceRow[]);
}

export async function POST(req: Request) {
  if (!verifyOrigin(req)) {
    return fail("UNAUTHORIZED", "Asal permintaan tidak valid", 401);
  }

  const user = await requireUser();
  if (!user) {
    return fail("UNAUTHORIZED", "Silakan login terlebih dahulu", 401);
  }
  const supabase = await createServerSupabase();

  const parsed = registerDeviceSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return fail("VALIDATION", "Nama perangkat harus 1 sampai 50 karakter", 422);
  }

  const { data, error } = await supabase.rpc("register_device", {
    p_device_name: parsed.data.deviceName,
  });

  if (error) {
    if (error.message.includes("RATE_LIMITED")) {
      return fail("RATE_LIMITED", "Batas registrasi perangkat tercapai", 429);
    }
    return fail("INTERNAL", "Gagal mendaftarkan perangkat", 500);
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row.new_device_id !== "string" || typeof row.device_key !== "string") {
    return fail("INTERNAL", "Respons registrasi perangkat tidak lengkap", 500);
  }

  return ok(
    {
      deviceId: row.new_device_id,
      deviceKey: row.device_key,
    },
    201,
  );
}
