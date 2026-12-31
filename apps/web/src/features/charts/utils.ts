import { formatWib } from "@smart-disc-lock/shared";
import type {
  BucketSeriesItem,
  ChartDatum,
  ChartEventType,
  RawScatterPoint,
  RawScatterSeries,
  RawSeriesItem,
  TriggerSeriesData,
} from "./types";

const WIB_OFFSET_MS = 7 * 3_600_000;
const DAY_MS = 86_400_000;
const pad = (n: number): string => String(n).padStart(2, "0");

export function toWibDateString(input: Date | number = Date.now()): string {
  const ms = typeof input === "number" ? input : input.getTime();
  const d = new Date(ms + WIB_OFFSET_MS);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function shiftWibDate(dateStr: string, deltaDays: number): string {
  const base = Date.parse(`${dateStr}T00:00:00+07:00`);
  if (Number.isNaN(base)) return toWibDateString();
  return toWibDateString(base + deltaDays * DAY_MS);
}

export function splitWibDateTime(input: string | number | Date): {
  fullWib: string;
  dateLine: string;
  timeLine: string;
} {
  const fullWib = formatWib(input);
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

export function eventTypeToLane(eventType: ChartEventType): 1 | 2 | 3 {
  if (eventType === "LOCKED") return 1;
  if (eventType === "UNLOCKED") return 2;
  return 3;
}

export function laneToLabel(lane: number): string {
  if (lane === 1) return "LOCKED";
  if (lane === 2) return "UNLOCKED";
  if (lane === 3) return "ALARM_ON";
  return "";
}

export function mapRawItemsToScatterSeries(
  items: ReadonlyArray<RawSeriesItem>
): RawScatterSeries {
  const locked: RawScatterPoint[] = [];
  const unlocked: RawScatterPoint[] = [];
  const alarmOn: RawScatterPoint[] = [];

  for (const item of items) {
    const x = Date.parse(item.occurred_at);
    if (Number.isNaN(x)) continue;
    const parts = splitWibDateTime(item.occurred_at);
    const point: RawScatterPoint = {
      id: item.id,
      x,
      y: eventTypeToLane(item.event_type),
      eventType: item.event_type,
      fullWib: parts.fullWib,
      dateLine: parts.dateLine,
      timeLine: parts.timeLine,
      title: item.title,
      description: item.description,
    };

    if (item.event_type === "LOCKED") locked.push(point);
    else if (item.event_type === "UNLOCKED") unlocked.push(point);
    else alarmOn.push(point);
  }

  return { locked, unlocked, alarmOn };
}

export function mapRawItemsToChartData(items: ReadonlyArray<RawSeriesItem>): ChartDatum[] {
  return items.map((item) => {
    const parts = splitWibDateTime(item.occurred_at);
    return {
      key: item.id,
      timestampIso: item.occurred_at,
      fullWib: parts.fullWib,
      dateLine: parts.dateLine,
      timeLine: parts.timeLine,
      locked: item.event_type === "LOCKED" ? 1 : 0,
      unlocked: item.event_type === "UNLOCKED" ? 1 : 0,
      alarmOn: item.event_type === "ALARM_ON" ? 1 : 0,
      rawTitle: item.title,
    };
  });
}

export function mapBucketsToChartData(buckets: ReadonlyArray<BucketSeriesItem>): ChartDatum[] {
  const grouped = new Map<string, ChartDatum>();

  for (const row of buckets) {
    let entry = grouped.get(row.bucket);
    if (!entry) {
      const parts = splitWibDateTime(row.bucket);
      entry = {
        key: row.bucket,
        timestampIso: row.bucket,
        fullWib: parts.fullWib,
        dateLine: parts.dateLine,
        timeLine: parts.timeLine,
        locked: 0,
        unlocked: 0,
        alarmOn: 0,
      };
      grouped.set(row.bucket, entry);
    }

    const total = Number(row.total);
    if (row.event_type === "LOCKED") entry.locked += total;
    if (row.event_type === "UNLOCKED") entry.unlocked += total;
    if (row.event_type === "ALARM_ON") entry.alarmOn += total;
  }

  return Array.from(grouped.values()).sort((a, b) =>
    a.timestampIso.localeCompare(b.timestampIso)
  );
}

export function transformTriggerSeries(series: TriggerSeriesData): ChartDatum[] {
  if (series.mode === "raw") {
    return mapRawItemsToChartData(series.items ?? []);
  }
  return mapBucketsToChartData(series.buckets ?? []);
}
