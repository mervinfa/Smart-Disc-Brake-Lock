import { useInfiniteQuery } from "@tanstack/react-query";
import { logFilterSchema, wibRange, type EventType } from "@smart-disc-lock/shared";
import { getSupabaseClient, type ActivityLogRow } from "@/lib/supabase";
import { extractNextCursor, type LogCursor } from "./utils";

export interface MobileLogQueryParams {
  deviceId: string | null;
  startDate: string;
  endDate: string;
  types: EventType[];
  q: string;
  limit?: number;
}

export interface MobileLogPage {
  items: ActivityLogRow[];
  nextCursor: LogCursor | null;
}

export function useDeviceLogs(params: MobileLogQueryParams) {
  const limit = params.limit ?? 30;
  const normalizedQuery = params.q.trim() || undefined;
  const normalizedTypes = params.types.length > 0 ? params.types : undefined;

  const validation = params.deviceId
    ? logFilterSchema.safeParse({
        deviceId: params.deviceId,
        startDate: params.startDate,
        endDate: params.endDate,
        types: normalizedTypes,
        q: normalizedQuery,
        limit,
      })
    : null;

  const validationError =
    validation && !validation.success
      ? validation.error.issues[0]?.message ?? "Filter log tidak valid."
      : null;

  const query = useInfiniteQuery({
    queryKey: [
      "logs",
      params.deviceId,
      params.startDate,
      params.endDate,
      normalizedTypes ?? null,
      normalizedQuery ?? null,
      limit,
    ],
    enabled: Boolean(params.deviceId && validation?.success),
    initialPageParam: null as LogCursor | null,
    getNextPageParam: (lastPage: MobileLogPage) => lastPage.nextCursor,
    queryFn: async ({ pageParam }): Promise<MobileLogPage> => {
      if (!validation || !validation.success) {
        return { items: [], nextCursor: null };
      }

      const parsed = logFilterSchema.parse({
        deviceId: validation.data.deviceId,
        startDate: validation.data.startDate,
        endDate: validation.data.endDate,
        types: validation.data.types,
        q: validation.data.q,
        beforeAt: pageParam?.beforeAt,
        beforeId: pageParam?.beforeId,
        limit: validation.data.limit,
      });

      const { from, to } = wibRange(parsed.startDate, parsed.endDate);
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.rpc("search_logs", {
        p_device_id: parsed.deviceId,
        p_from: from,
        p_to: to,
        p_types: parsed.types ?? null,
        p_query: parsed.q ?? null,
        p_before_at: parsed.beforeAt ?? null,
        p_before_id: parsed.beforeId ?? null,
        p_limit: parsed.limit,
      });

      if (error) {
        throw new Error("Gagal memuat riwayat aktivitas.");
      }

      const items = (data ?? []) as ActivityLogRow[];
      return {
        items,
        nextCursor: extractNextCursor(items, parsed.limit),
      };
    },
  });

  return { ...query, validationError };
}
