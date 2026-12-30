import { logFilterSchema, type EventType } from "@smart-disc-lock/shared";
import type { LogCursor, LogsApiResponse, LogsPageData } from "./types";
import { buildLogsQueryString } from "./utils";

export interface FetchLogsInput {
  deviceId: string;
  startDate: string;
  endDate: string;
  types?: EventType[];
  q?: string;
  cursor?: LogCursor | null;
  limit?: number;
  signal?: AbortSignal;
}

export async function fetchDeviceLogs(input: FetchLogsInput): Promise<LogsPageData> {
  const parsed = logFilterSchema.parse({
    deviceId: input.deviceId,
    startDate: input.startDate,
    endDate: input.endDate,
    types: input.types && input.types.length > 0 ? input.types : undefined,
    q: input.q?.trim() || undefined,
    beforeAt: input.cursor?.beforeAt,
    beforeId: input.cursor?.beforeId,
    limit: input.limit ?? 50,
  });

  const queryString = buildLogsQueryString({
    deviceId: parsed.deviceId,
    startDate: parsed.startDate,
    endDate: parsed.endDate,
    types: parsed.types,
    q: parsed.q,
    beforeAt: parsed.beforeAt,
    beforeId: parsed.beforeId,
    limit: parsed.limit,
  });

  const response = await fetch(`/api/logs?${queryString}`, {
    method: "GET",
    headers: { accept: "application/json" },
    signal: input.signal,
  });

  const payload = (await response.json().catch(() => ({}))) as LogsApiResponse;
  if (!response.ok || !payload.data) {
    throw new Error(payload.error?.message ?? "Gagal memuat riwayat aktivitas.");
  }

  return payload.data;
}
