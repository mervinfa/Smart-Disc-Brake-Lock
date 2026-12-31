"use client";

import { AlertTriangle, BellOff } from "lucide-react";

export interface EmergencyBannerProps {
  visible: boolean;
  waiting: boolean;
  elapsedSeconds: number;
  onSilence: () => void;
}

export function EmergencyBanner({
  visible,
  waiting,
  elapsedSeconds,
  onSilence,
}: EmergencyBannerProps) {
  if (!visible) return null;

  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-500 bg-rose-600 p-4 text-zinc-100 motion-safe:animate-pulse"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-6 w-6 shrink-0" strokeWidth={1.75} />
          <div>
            <p className="text-base font-bold">BAHAYA: Alarm sedang berbunyi</p>
            <p className="font-mono text-xs tabular-nums text-zinc-100/90">
              Durasi berjalan: {elapsedSeconds} detik (auto-off 15 detik)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSilence}
          disabled={waiting}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 text-sm font-bold text-zinc-100 transition hover:bg-zinc-800 disabled:opacity-70"
        >
          <BellOff className="h-4 w-4" strokeWidth={1.75} />
          {waiting ? "Menunggu perangkat" : "MATIKAN ALARM"}
        </button>
      </div>
    </div>
  );
}
