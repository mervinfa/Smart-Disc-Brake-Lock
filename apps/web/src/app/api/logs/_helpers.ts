import {
  eventTypes,
  logFilterSchema,
  logSeriesFilterSchema,
  wibRange,
  type EventType,
  type LogFilter,
  type LogSeriesFilter,
} from "@smart-disc-lock/shared";

const DAY_MS = 86_400_000;
export const RAW_SERIES_LIMIT = 1000;

export type ApiErrorCode = "UNAUTHORIZED" | "NOT_FOUND" | "VALIDATION" | "RATE_LIMITED" | "INTERNAL";

export interface ActivityLogRecord {
  id: string;
  device_id: string;
  event_type: EventType;
  title: string;
  description: string | null;
  duration_seconds: number | null;
  occurred_at: string;
}

export interface TriggerSeriesBucketRecord {
  bucket: string;
  event_type: "LOCKED" | "UNLOCKED" | "ALARM_ON";
  total: number | string;
}

export interface LogsApiResult {
  items: ActivityLogRecord[];
  nextCursor: { beforeAt: string; beforeId: string } | null;
  hasMore: boolean;
}

export type SeriesMode = "raw" | "hour" | "day";

export interface SeriesApiResult {
  mode: SeriesMode;
  truncated: boolean;
  items?: Array<{
    id: string;
    event_type: "LOCKED" | "UNLOCKED" | "ALARM_ON";
    title: string;
    description: string | null;
    occurred_at: string;
  }>;
  buckets?: Array<{
    bucket: string;
    event_type: "LOCKED" | "UNLOCKED" | "ALARM_ON";
    total: number;
  }>;
}

export interface LogsSupabaseClient {
  rpc: (
    fn: string,
    args: Record<string, unknown>
  ) => Promise<{ data: unknown; error: { message: string } | null }>;
  from: (table: string) => {
    select: (columns: string) => {
      eq: (col: string, val: string) => {
        in: (col: string, vals: ReadonlyArray<string>) => {
          gte: (col: string, val: string) => {
            lt: (col: string, val: string) => {
              order: (col: string, opts: { ascending: boolean }) => {
                limit: (
                  n: number
                ) => Promise<{ data: unknown; error: { message: string } | null }>;
              };
            };
          };
        };
      };
    };
  };
}

export function okJson<T>(data: T, status = 200): Response {
  return new Response(JSON.stringify({ data }), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function errorJson(code: ApiErrorCode, message: string, status: number): Response {
  return new Response(JSON.stringify({ error: { code, message } }), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function parseTypesParam(raw: string | null): EventType[] | undefined | "INVALID" {
  if (!raw || raw.trim() === "") return undefined;
  const parts = raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  if (parts.length === 0) return undefined;

  const allowed = new Set<string>(eventTypes);
  const valid: EventType[] = [];
  for (const part of parts) {
    if (!allowed.has(part)) return "INVALID";
    valid.push(part as EventType);
  }
  return valid;
}

export function parseLogsQuery(
  searchParams: URLSearchParams
): { ok: true; data: LogFilter } | { ok: false; message: string } {
  const beforeAt = searchParams.get("beforeAt") || undefined;
  const beforeId = searchParams.get("beforeId") || undefined;

  if ((beforeAt && !beforeId) || (!beforeAt && beforeId)) {
    return {
      ok: false,
      message: "Parameter beforeAt dan beforeId wajib dikirim berpasangan.",
    };
  }

  const parsedTypes = parseTypesParam(searchParams.get("types"));
  if (parsedTypes === "INVALID") {
    return {
      ok: false,
      message: "Nilai parameter types tidak valid.",
    };
  }

  const rawLimit = searchParams.get("limit");
  const candidate: Record<string, unknown> = {
    deviceId: searchParams.get("deviceId") ?? "",
    startDate: searchParams.get("startDate") ?? "",
    endDate: searchParams.get("endDate") ?? "",
  };

  if (parsedTypes !== undefined) candidate.types = parsedTypes;
  const q = searchParams.get("q");
  if (q !== null && q.trim() !== "") candidate.q = q;
  if (beforeAt !== undefined) candidate.beforeAt = beforeAt;
  if (beforeId !== undefined) candidate.beforeId = beforeId;
  if (rawLimit !== null && rawLimit !== "") candidate.limit = rawLimit;

  const result = logFilterSchema.safeParse(candidate);
  if (!result.success) {
    return {
      ok: false,
      message: result.error.issues[0]?.message ?? "Parameter filter log tidak valid.",
    };
  }

  return { ok: true, data: result.data };
}

export function parseSeriesQuery(
  searchParams: URLSearchParams
): { ok: true; data: LogSeriesFilter } | { ok: false; message: string } {
  const result = logSeriesFilterSchema.safeParse({
    deviceId: searchParams.get("deviceId") ?? "",
    startDate: searchParams.get("startDate") ?? "",
    endDate: searchParams.get("endDate") ?? "",
  });

  if (!result.success) {
    return {
      ok: false,
      message: result.error.issues[0]?.message ?? "Parameter grafik tidak valid.",
    };
  }

  return { ok: true, data: result.data };
}

export function resolveSeriesMode(startDate: string, endDate: string): SeriesMode {
  const startMs = Date.parse(`${startDate}T00:00:00+07:00`);
  const endMs = Date.parse(`${endDate}T00:00:00+07:00`);
  const inclusiveDays = Math.floor((endMs - startMs) / DAY_MS) + 1;
  if (inclusiveDays <= 2) return "raw";
  if (inclusiveDays <= 14) return "hour";
  return "day";
}

export async function executeLogsSearch(
  client: LogsSupabaseClient,
  filter: LogFilter
): Promise<LogsApiResult> {
  const { from, to } = wibRange(filter.startDate, filter.endDate);
  const queryLimit = filter.limit < 100 ? filter.limit + 1 : 100;

  const { data, error } = await client.rpc("search_logs", {
    p_device_id: filter.deviceId,
    p_from: from,
    p_to: to,
    p_types: filter.types ?? null,
    p_query: filter.q ?? null,
    p_before_at: filter.beforeAt ?? null,
    p_before_id: filter.beforeId ?? null,
    p_limit: queryLimit,
  });

  if (error) {
    throw new Error("DB_LOGS_QUERY_FAILED");
  }

  const rows = (Array.isArray(data) ? data : []) as ActivityLogRecord[];
  const hasMore =
    filter.limit < 100 ? rows.length > filter.limit : rows.length === 100;
  const items = filter.limit < 100 ? rows.slice(0, filter.limit) : rows;
  const last = items[items.length - 1];

  return {
    items,
    hasMore,
    nextCursor: hasMore && last ? { beforeAt: last.occurred_at, beforeId: last.id } : null,
  };
}

export async function executeTriggerSeries(
  client: LogsSupabaseClient,
  filter: LogSeriesFilter
): Promise<SeriesApiResult> {
  const { from, to } = wibRange(filter.startDate, filter.endDate);
  const mode = resolveSeriesMode(filter.startDate, filter.endDate);

  if (mode === "raw") {
    const { data, error } = await client
      .from("activity_logs")
      .select("id, event_type, title, description, occurred_at")
      .eq("device_id", filter.deviceId)
      .in("event_type", ["LOCKED", "UNLOCKED", "ALARM_ON"])
      .gte("occurred_at", from)
      .lt("occurred_at", to)
      .order("occurred_at", { ascending: true })
      .limit(RAW_SERIES_LIMIT);

    if (error) {
      throw new Error("DB_SERIES_RAW_FAILED");
    }

    const items = (Array.isArray(data) ? data : []) as NonNullable<SeriesApiResult["items"]>;
    return {
      mode: "raw",
      truncated: items.length >= RAW_SERIES_LIMIT,
      items,
    };
  }

  const { data, error } = await client.rpc("get_trigger_series", {
    p_device_id: filter.deviceId,
    p_from: from,
    p_to: to,
    p_bucket: mode,
  });

  if (error) {
    throw new Error("DB_SERIES_BUCKET_FAILED");
  }

  const rawBuckets = (Array.isArray(data) ? data : []) as TriggerSeriesBucketRecord[];
  const buckets = rawBuckets.map((row) => ({
    bucket: row.bucket,
    event_type: row.event_type,
    total: Number(row.total),
  }));

  return {
    mode,
    truncated: false,
    buckets,
  };
}
