import type { EventType } from "@smart-disc-lock/shared";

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

export interface EventBadgeStyle {
  label: string;
  className: string;
}

export const EVENT_BADGE_STYLES: Record<EventType, EventBadgeStyle> = {
  ALARM_ON: {
    label: "Alarm Menyala",
    className: "border-rose-500/40 bg-rose-500/15 text-rose-400",
  },
  ALARM_OFF: {
    label: "Alarm Berhenti",
    className: "border-amber-500/40 bg-amber-500/15 text-amber-400",
  },
  LOCKED: {
    label: "Terkunci",
    className: "border-emerald-500/40 bg-emerald-500/15 text-emerald-400",
  },
  UNLOCKED: {
    label: "Terbuka",
    className: "border-sky-500/40 bg-sky-500/15 text-sky-400",
  },
  SYSTEM_ON: {
    label: "Proteksi Aktif",
    className: "border-emerald-500/40 bg-emerald-500/15 text-emerald-400",
  },
  SYSTEM_OFF: {
    label: "Proteksi Nonaktif",
    className: "border-zinc-700 bg-zinc-800 text-zinc-400",
  },
};

export function formatDuration(seconds: number | null): string {
  if (seconds === null || seconds < 0) return "-";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} detik`;
  return `${mins} m ${secs} d`;
}

export function buildLogsQueryString(params: {
  deviceId: string;
  startDate: string;
  endDate: string;
  types?: EventType[];
  q?: string;
  beforeAt?: string;
  beforeId?: string;
  limit?: number;
}): string {
  const qs = new URLSearchParams();
  qs.set("deviceId", params.deviceId);
  qs.set("startDate", params.startDate);
  qs.set("endDate", params.endDate);
  if (params.types && params.types.length > 0) {
    qs.set("types", params.types.join(","));
  }
  const trimmedQ = params.q?.trim();
  if (trimmedQ) {
    qs.set("q", trimmedQ);
  }
  if (params.beforeAt && params.beforeId) {
    qs.set("beforeAt", params.beforeAt);
    qs.set("beforeId", params.beforeId);
  }
  if (params.limit !== undefined) {
    qs.set("limit", String(params.limit));
  }
  return qs.toString();
}
