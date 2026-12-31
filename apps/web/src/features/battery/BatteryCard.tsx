import { batteryLevel, estimateDays } from "@smart-disc-lock/shared";
import { Battery, BatteryLow, BatteryMedium } from "lucide-react";

export interface BatteryCardProps {
  percent: number | null;
  voltage: number | null;
}

export function BatteryCard({ percent, voltage }: BatteryCardProps) {
  const safePercent = percent ?? 0;
  const level = percent === null ? null : batteryLevel(safePercent);
  const days = percent === null ? null : estimateDays(safePercent);

  const toneClass =
    level === "OPTIMAL"
      ? "text-emerald-400"
      : level === "CUKUP"
        ? "text-amber-400"
        : level === "BATERAI LEMAH"
          ? "text-rose-400"
          : "text-zinc-400";

  const barClass =
    level === "OPTIMAL"
      ? "bg-emerald-500"
      : level === "CUKUP"
        ? "bg-amber-500"
        : "bg-rose-500";

  const Icon =
    level === "BATERAI LEMAH"
      ? BatteryLow
      : level === "CUKUP"
        ? BatteryMedium
        : Battery;

  return (
    <article className="glass-panel rounded-xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-zinc-400">Daya baterai</p>
          <p className="mt-1 font-mono text-xs text-zinc-500">Li-Ion 3.2 V sampai 4.2 V</p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-800/80 ${toneClass}`}
        >
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <span className={`font-mono text-2xl font-bold tabular-nums ${toneClass}`}>
          {percent === null ? "--" : `${safePercent}%`}
        </span>
        <span className="font-mono text-sm tabular-nums text-zinc-400">
          {voltage === null ? "-- V" : `${Number(voltage).toFixed(2)} V`}
        </span>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-sm bg-zinc-800">
        <div
          className={`h-full rounded-sm transition-all duration-500 ${barClass}`}
          style={{ width: `${Math.min(100, Math.max(0, safePercent))}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <span className={`font-semibold ${toneClass}`}>{level ?? "MENUNGGU DATA"}</span>
        <span className="font-mono tabular-nums text-zinc-400">
          {days === null ? "Estimasi: --" : `Estimasi: ${days} hari`}
        </span>
      </div>
    </article>
  );
}
