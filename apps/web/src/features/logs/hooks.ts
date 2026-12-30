"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { logFilterSchema, type EventType } from "@smart-disc-lock/shared";
import { fetchDeviceLogs } from "./api";
import type { LogCursor, LogsPageData } from "./types";

export interface UseLogsFilterParams {
  deviceId: string;
  startDate: string;
  endDate: string;
  types: EventType[];
  q: string;
  limit?: number;
}

export function useDeviceLogsQuery(params: UseLogsFilterParams) {
  const normalizedTypes = params.types.length > 0 ? params.types : undefined;
  const normalizedQ = params.q.trim() || undefined;
  const limit = params.limit ?? 50;

  const validation = logFilterSchema.safeParse({
    deviceId: params.deviceId,
    startDate: params.startDate,
    endDate: params.endDate,
    types: normalizedTypes,
    q: normalizedQ,
    limit,
  });

  const validationError = validation.success
    ? null
    : validation.error.issues[0]?.message ?? "Filter log tidak valid.";

  const query = useInfiniteQuery({
    queryKey: [
      "logs",
      params.deviceId,
      params.startDate,
      params.endDate,
      normalizedTypes ?? null,
      normalizedQ ?? null,
      limit,
    ],
    enabled: Boolean(params.deviceId) && validation.success,
    initialPageParam: null as LogCursor | null,
    getNextPageParam: (lastPage: LogsPageData) =>
      lastPage.hasMore ? lastPage.nextCursor : null,
    queryFn: ({ pageParam, signal }) =>
      fetchDeviceLogs({
        deviceId: params.deviceId,
        startDate: params.startDate,
        endDate: params.endDate,
        types: normalizedTypes,
        q: normalizedQ,
        cursor: pageParam,
        limit,
        signal,
      }),
  });

  return { ...query, validationError };
}
