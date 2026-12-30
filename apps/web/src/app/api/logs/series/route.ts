import { createServerSupabase, requireUser } from "@/lib/supabase";
import {
  errorJson,
  executeTriggerSeries,
  okJson,
  parseSeriesQuery,
  type LogsSupabaseClient,
} from "../_helpers";

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await requireUser();
    if (!user) {
      return errorJson("UNAUTHORIZED", "Sesi tidak valid. Silakan masuk kembali.", 401);
    }

    const url = new URL(request.url);
    const parsed = parseSeriesQuery(url.searchParams);
    if (!parsed.ok) {
      return errorJson("VALIDATION", parsed.message, 422);
    }

    const supabase = await createServerSupabase();
    const result = await executeTriggerSeries(
      supabase as unknown as LogsSupabaseClient,
      parsed.data
    );
    return okJson(result);
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return errorJson("UNAUTHORIZED", "Sesi tidak valid. Silakan masuk kembali.", 401);
    }
    return errorJson("INTERNAL", "Gagal memuat data grafik aktivitas.", 500);
  }
}
