import { logSeriesFilterSchema } from "@smart-disc-lock/shared";
import type { TriggerSeriesApiResponse, TriggerSeriesData } from "./types";

export interface FetchTriggerSeriesInput {
  deviceId: string;
  startDate: string;
  endDate: string;
  signal?: AbortSignal;
}

export async function fetchTriggerSeries(
  input: FetchTriggerSeriesInput
): Promise<TriggerSeriesData> {
  const parsed = logSeriesFilterSchema.parse({
    deviceId: input.deviceId,
    startDate: input.startDate,
    endDate: input.endDate,
  });

  const qs = new URLSearchParams({
    deviceId: parsed.deviceId,
    startDate: parsed.startDate,
    endDate: parsed.endDate,
  });

  const response = await fetch(`/api/logs/series?${qs.toString()}`, {
    method: "GET",
    headers: { accept: "application/json" },
    signal: input.signal,
  });

  const payload = (await response.json().catch(() => ({}))) as TriggerSeriesApiResponse;
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? "Gagal memuat data grafik aktivitas.");
  }

  return payload.data;
}
