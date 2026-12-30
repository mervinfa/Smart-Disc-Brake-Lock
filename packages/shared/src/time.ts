const WIB_OFFSET_MS = 7 * 3_600_000;
const DAY_MS = 86_400_000;
const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

const pad = (n: number): string => String(n).padStart(2, "0");

export function formatWib(input: string | number | Date): string {
  const d = new Date(new Date(input).getTime() + WIB_OFFSET_MS);
  const dayName = DAYS[d.getUTCDay()] ?? "";
  const monthName = MONTHS[d.getUTCMonth()] ?? "";
  return `${dayName}, ${d.getUTCDate()} ${monthName} ${d.getUTCFullYear()} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

export function wibRange(startDate: string, endDate: string): { from: string; to: string } {
  const from = new Date(`${startDate}T00:00:00+07:00`);
  const to = new Date(new Date(`${endDate}T00:00:00+07:00`).getTime() + DAY_MS);
  return { from: from.toISOString(), to: to.toISOString() };
}
