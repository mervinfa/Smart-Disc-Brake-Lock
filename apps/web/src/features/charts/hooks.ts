"use client";

import { useQuery } from "@tanstack/react-query";
import { logSeriesFilterSchema } from "@smart-disc-lock/shared";
import { fetchTriggerSeries } from "./api";

export function useTriggerSeriesQuery(params: {
  deviceId: string;
  startDate: string;
  endDate: string;
}) {
  const validation = logSeriesFilterSchema.safeParse({
    deviceId: params.deviceId,
    startDate: params.startDate,
    endDate: params.endDate,
  });

  const validationError = validation.success
    ? null
    : validation.error.issues[0]?.message ?? "Rentang tanggal grafik tidak valid.";

  const query = useQuery({
    queryKey: ["trigger-series", params.deviceId, params.startDate, params.endDate],
    enabled: Boolean(params.deviceId) && validation.success,
    queryFn: ({ signal }) =>
      fetchTriggerSeries({
        deviceId: params.deviceId,
        startDate: params.startDate,
        endDate: params.endDate,
        signal,
      }),
  });

  return { ...query, validationError };
}
