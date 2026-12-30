import { useQuery } from "@tanstack/react-query";
import { logSeriesFilterSchema, wibRange } from "@smart-disc-lock/shared";
import { getSupabaseClient, type ActivityLogRow, type TriggerSeriesRow } from "@/lib/supabase";
import {
  aggregateSeriesToPoints,
  mapRawLogsToPoints,
  RAW_EVENT_LIMIT,
  resolveChartMode,
  type ChartMode,
  type ChartPoint,
} from "./utils";

export interface MobileTriggerSeriesResult {
  mode: ChartMode;
  truncated: boolean;
  points: ChartPoint[];
}

export function useTriggerSeries(params: {
  deviceId: string | null;
  startDate: string;
  endDate: string;
}) {
  const validation = params.deviceId
    ? logSeriesFilterSchema.safeParse({
        deviceId: params.deviceId,
        startDate: params.startDate,
        endDate: params.endDate,
      })
    : null;

  const validationError =
    validation && !validation.success
      ? validation.error.issues[0]?.message ?? "Rentang tanggal grafik tidak valid."
      : null;

  const query = useQuery({
    queryKey: ["trigger-series", params.deviceId, params.startDate, params.endDate],
    enabled: Boolean(params.deviceId && validation?.success),
    queryFn: async (): Promise<MobileTriggerSeriesResult> => {
      if (!validation || !validation.success) {
        return { mode: "raw", truncated: false, points: [] };
      }

      const { deviceId, startDate, endDate } = validation.data;
      const mode = resolveChartMode(startDate, endDate);
      const { from, to } = wibRange(startDate, endDate);
      const supabase = getSupabaseClient();

      if (mode === "raw") {
        const { data, error } = await supabase
          .from("activity_logs")
          .select("id, device_id, event_type, title, description, duration_seconds, occurred_at")
          .eq("device_id", deviceId)
          .in("event_type", ["LOCKED", "UNLOCKED", "ALARM_ON"])
          .gte("occurred_at", from)
          .lt("occurred_at", to)
          .order("occurred_at", { ascending: true })
          .limit(RAW_EVENT_LIMIT);

        if (error) {
          throw new Error("Gagal memuat data grafik aktivitas.");
        }

        const rows = (data ?? []) as ActivityLogRow[];
        return {
          mode,
          truncated: rows.length >= RAW_EVENT_LIMIT,
          points: mapRawLogsToPoints(rows),
        };
      }

      const { data, error } = await supabase.rpc("get_trigger_series", {
        p_device_id: deviceId,
        p_from: from,
        p_to: to,
        p_bucket: mode,
      });

      if (error) {
        throw new Error("Gagal memuat agregasi grafik trigger.");
      }

      const rows = (data ?? []) as TriggerSeriesRow[];
      return {
        mode,
        truncated: false,
        points: aggregateSeriesToPoints(rows),
      };
    },
  });

  return { ...query, validationError };
}
