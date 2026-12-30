import type { EventType } from "@smart-disc-lock/shared";

export interface EventBadgeMeta {
  label: string;
  textClass: string;
  boxClass: string;
}

export const EVENT_META: Record<EventType, EventBadgeMeta> = {
  ALARM_ON: {
    label: "Alarm Menyala",
    textClass: "text-rose-400",
    boxClass: "border-rose-500/40 bg-rose-500/15",
  },
  ALARM_OFF: {
    label: "Alarm Berhenti",
    textClass: "text-amber-400",
    boxClass: "border-amber-500/40 bg-amber-500/15",
  },
  LOCKED: {
    label: "Terkunci",
    textClass: "text-emerald-400",
    boxClass: "border-emerald-500/40 bg-emerald-500/15",
  },
  UNLOCKED: {
    label: "Terbuka",
    textClass: "text-sky-400",
    boxClass: "border-sky-500/40 bg-sky-500/15",
  },
  SYSTEM_ON: {
    label: "Proteksi Aktif",
    textClass: "text-emerald-400",
    boxClass: "border-emerald-500/40 bg-emerald-500/15",
  },
  SYSTEM_OFF: {
    label: "Proteksi Nonaktif",
    textClass: "text-zinc-400",
    boxClass: "border-zinc-700 bg-zinc-800",
  },
};

export interface LogCursor {
  beforeAt: string;
  beforeId: string;
}

export function extractNextCursor(
  rows: ReadonlyArray<{ id: string; occurred_at: string }>,
  limit: number
): LogCursor | null {
  if (rows.length < limit || rows.length === 0) return null;
  const last = rows[rows.length - 1];
  if (!last) return null;
  return { beforeAt: last.occurred_at, beforeId: last.id };
}
