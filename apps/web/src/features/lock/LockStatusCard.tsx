import { formatWib } from "@smart-disc-lock/shared";
import { Lock, LockOpen } from "lucide-react";

export interface LockStatusCardProps {
  isLocked: boolean;
  isOffline: boolean;
  updatedAt: string | null;
}

export function LockStatusCard({ isLocked, isOffline, updatedAt }: LockStatusCardProps) {
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
            Status Silinder Kunci
          </p>
          <p className="mt-0.5 text-xs text-zinc-500">Limit switch Pin 14</p>
        </div>
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-lg ${
            isLocked
              ? "bg-emerald-500/15 text-emerald-400"
              : "bg-amber-500/15 text-amber-400"
          }`}
        >
          {isLocked ? (
            <Lock className="h-5 w-5" strokeWidth={2} />
          ) : (
            <LockOpen className="h-5 w-5" strokeWidth={2} />
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span
          className={`text-2xl font-bold ${
            isLocked ? "text-emerald-400" : "text-amber-400"
          }`}
        >
          {isLocked ? "TERKUNCI" : "TERBUKA"}
        </span>
        {isOffline && (
          <span className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
            Data terakhir
          </span>
        )}
      </div>

      <p className="mt-3 font-mono text-xs text-zinc-400">
        {updatedAt ? `Diperbarui: ${formatWib(updatedAt)}` : "Belum ada data"}
      </p>
    </article>
  );
}
