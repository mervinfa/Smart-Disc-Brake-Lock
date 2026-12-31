import { formatWib } from "@smart-disc-lock/shared";
import { Lock, LockOpen } from "lucide-react";

export interface LockStatusCardProps {
  isLocked: boolean;
  isOffline: boolean;
  updatedAt: string | null;
}

export function LockStatusCard({ isLocked, isOffline, updatedAt }: LockStatusCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-zinc-400">Status kunci</p>
        {isLocked ? (
          <Lock className="h-[18px] w-[18px] text-zinc-400" strokeWidth={1.75} />
        ) : (
          <LockOpen className="h-[18px] w-[18px] text-zinc-400" strokeWidth={1.75} />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={`inline-block h-2 w-2 rounded-full ${
            isLocked ? "bg-emerald-500" : "bg-amber-500"
          }`}
        />
        <span className="text-2xl font-semibold tracking-tight text-zinc-100">
          {isLocked ? "Terkunci" : "Terbuka"}
        </span>
        {isOffline && (
          <span className="rounded-md border border-zinc-700 px-2 py-0.5 text-xs text-zinc-400">
            Data terakhir
          </span>
        )}
      </div>

      <p className="mt-3 font-mono text-xs tabular-nums text-zinc-400">
        {updatedAt ? formatWib(updatedAt) : "Limit switch Pin 14"}
      </p>
    </article>
  );
}
