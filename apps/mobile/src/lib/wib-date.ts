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

export function countDaysInclusive(startDate: string, endDate: string): number {
  const start = Date.parse(`${startDate}T00:00:00+07:00`);
  const end = Date.parse(`${endDate}T00:00:00+07:00`);
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
  return Math.floor((end - start) / DAY_MS) + 1;
}
