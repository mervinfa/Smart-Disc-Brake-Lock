import { createServerSupabase, requireUser } from "@/lib/supabase";
import {
  errorJson,
  executeLogsSearch,
  okJson,
  parseLogsQuery,
  type LogsSupabaseClient,
} from "./_helpers";

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await requireUser();
    if (!user) {
      return errorJson("UNAUTHORIZED", "Sesi tidak valid. Silakan masuk kembali.", 401);
    }

    const url = new URL(request.url);
    const parsed = parseLogsQuery(url.searchParams);
    if (!parsed.ok) {
      return errorJson("VALIDATION", parsed.message, 422);
    }

    const supabase = await createServerSupabase();
    const result = await executeLogsSearch(
      supabase as unknown as LogsSupabaseClient,
      parsed.data
    );
    return okJson(result);
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return errorJson("UNAUTHORIZED", "Sesi tidak valid. Silakan masuk kembali.", 401);
    }
    return errorJson("INTERNAL", "Gagal memuat riwayat aktivitas.", 500);
  }
}
