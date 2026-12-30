import { formatWib } from "@smart-disc-lock/shared";
import { countDaysInclusive } from "@/lib/wib-date";
import type { ActivityLogRow, TriggerSeriesRow } from "@/lib/supabase";

export type ChartMode = "raw" | "hour" | "day";
export type ChartEventType = "LOCKED" | "UNLOCKED" | "ALARM_ON";

export const RAW_EVENT_LIMIT = 1000;

export interface ChartPoint {
  key: string;
  timestampIso: string;
  fullWib: string;
  dateLine: string;
  timeLine: string;
  locked: number;
  unlocked: number;
  alarmOn: number;
  rawTitle?: string;
}

export function resolveChartMode(startDate: string, endDate: string): ChartMode {
  const days = countDaysInclusive(startDate, endDate);
  if (days <= 2) return "raw";
  if (days <= 14) return "hour";
  return "day";
}

export function splitWibLabel(isoTimestamp: string): {
  fullWib: string;
  dateLine: string;
  timeLine: string;
} {
  const fullWib = formatWib(isoTimestamp);
  const lastSpace = fullWib.lastIndexOf(" ");
  if (lastSpace === -1) {
    return { fullWib, dateLine: fullWib, timeLine: "" };
  }
  return {
    fullWib,
    dateLine: fullWib.slice(0, lastSpace),
    timeLine: fullWib.slice(lastSpace + 1),
  };
}

export function mapRawLogsToPoints(rows: ReadonlyArray<ActivityLogRow>): ChartPoint[] {
  return rows.map((row) => {
    const parts = splitWibLabel(row.occurred_at);
    return {
      key: row.id,
      timestampIso: row.occurred_at,
      fullWib: parts.fullWib,
      dateLine: parts.dateLine,
      timeLine: parts.timeLine,
      locked: row.event_type === "LOCKED" ? 1 : 0,
      unlocked: row.event_type === "UNLOCKED" ? 1 : 0,
      alarmOn: row.event_type === "ALARM_ON" ? 1 : 0,
      rawTitle: row.title,
    };
  });
}

export function aggregateSeriesToPoints(rows: ReadonlyArray<TriggerSeriesRow>): ChartPoint[] {
  const byBucket = new Map<string, ChartPoint>();

  for (const row of rows) {
    let point = byBucket.get(row.bucket);
    if (!point) {
      const parts = splitWibLabel(row.bucket);
      point = {
        key: row.bucket,
        timestampIso: row.bucket,
        fullWib: parts.fullWib,
        dateLine: parts.dateLine,
        timeLine: parts.timeLine,
        locked: 0,
        unlocked: 0,
        alarmOn: 0,
      };
      byBucket.set(row.bucket, point);
    }

    const total = Number(row.total);
    if (row.event_type === "LOCKED") point.locked += total;
    if (row.event_type === "UNLOCKED") point.unlocked += total;
    if (row.event_type === "ALARM_ON") point.alarmOn += total;
  }

  return Array.from(byBucket.values()).sort((a, b) =>
    a.timestampIso.localeCompare(b.timestampIso)
  );
}
