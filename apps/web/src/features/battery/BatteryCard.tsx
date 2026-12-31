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

  const labelText =
    level === "OPTIMAL"
      ? "Optimal"
      : level === "CUKUP"
        ? "Cukup"
        : level === "BATERAI LEMAH"
          ? "Baterai lemah"
          : "Menunggu data";

  const Icon =
    level === "BATERAI LEMAH"
      ? BatteryLow
      : level === "CUKUP"
        ? BatteryMedium
        : Battery;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-zinc-400">Baterai</p>
        <Icon className="h-[18px] w-[18px] text-zinc-400" strokeWidth={1.75} />
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-medium tabular-nums text-zinc-100">
          {percent === null ? "--" : `${safePercent}%`}
        </span>
        <span className="font-mono text-sm tabular-nums text-zinc-400">
          {voltage === null ? "-- V" : `${Number(voltage).toFixed(2)} V`}
        </span>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-sm bg-zinc-800">
        <div
          className={`h-full rounded-sm transition-all duration-300 ${barClass}`}
          style={{ width: `${Math.min(100, Math.max(0, safePercent))}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <span className={`font-medium ${toneClass}`}>{labelText}</span>
        <span className="font-mono tabular-nums text-zinc-400">
          {days === null ? "Estimasi: --" : `Estimasi ${days} hari`}
        </span>
      </div>
    </article>
  );
}
