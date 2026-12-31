"use client";

import { formatWib } from "@smart-disc-lock/shared";
import { ShieldAlert, ShieldCheck, Volume2, VolumeX } from "lucide-react";

export interface AlarmStatusCardProps {
  isAlarmActive: boolean;
  isProtectionEnabled: boolean;
  waitingCommand: boolean;
  audioEnabled: boolean;
  isTestingAudio: boolean;
  lastAlarmAt: string | null;
  lastAlarmOffAt: string | null;
  lastDurationSeconds: number | null;
  onToggleProtection: () => void;
  onToggleAudio: () => void;
  onTestSound: () => void;
}

export function AlarmStatusCard({
  isAlarmActive,
  isProtectionEnabled,
  waitingCommand,
  audioEnabled,
  isTestingAudio,
  lastAlarmAt,
  lastAlarmOffAt,
  lastDurationSeconds,
  onToggleProtection,
  onToggleAudio,
  onTestSound,
}: AlarmStatusCardProps) {
  return (
    <article className="glass-panel rounded-xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-zinc-400">Status alarm dan proteksi</p>
          <p className="mt-1 font-mono text-xs text-zinc-500">Sensor getar SW-420 Pin 27</p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
            isAlarmActive
              ? "bg-rose-600/20 text-rose-400"
              : "bg-emerald-500/15 text-emerald-400"
          }`}
        >
          {isAlarmActive ? (
            <ShieldAlert className="h-5 w-5" strokeWidth={1.75} />
          ) : (
            <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={`text-2xl font-bold tracking-tight ${
            isAlarmActive ? "text-rose-400" : "text-emerald-400"
          }`}
        >
          {isAlarmActive ? "BAHAYA" : "AMAN"}
        </span>
        {waitingCommand && (
          <span className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-xs text-amber-400">
            Menunggu perangkat
          </span>
        )}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <button
          type="button"
          onClick={onToggleProtection}
          disabled={waitingCommand}
          className={`min-h-[44px] rounded-lg border px-3 text-xs font-semibold transition duration-200 disabled:opacity-60 ${
            isProtectionEnabled
              ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
              : "border-zinc-700 bg-zinc-800/80 text-zinc-400 hover:border-zinc-600"
          }`}
        >
          Proteksi: {isProtectionEnabled ? "ON" : "OFF"}
        </button>

        <button
          type="button"
          onClick={onToggleAudio}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition duration-200 ${
            audioEnabled
              ? "border-sky-500/50 bg-sky-500/15 text-sky-400 hover:bg-sky-500/25"
              : "border-zinc-700 bg-zinc-800/80 text-zinc-400 hover:border-zinc-600"
          }`}
        >
          {audioEnabled ? (
            <Volume2 className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <VolumeX className="h-4 w-4" strokeWidth={1.75} />
          )}
          Sirine Web: {audioEnabled ? "ON" : "OFF"}
        </button>

        <button
          type="button"
          onClick={onTestSound}
          className="min-h-[44px] rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 text-xs font-semibold text-amber-400 transition duration-200 hover:bg-amber-500/25"
        >
          {isTestingAudio ? "MEMUTAR..." : "TES BUNYI"}
        </button>
      </div>

      <dl className="mt-4 grid gap-3 border-t border-zinc-800/80 pt-3 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-zinc-500">Terakhir nyala</dt>
          <dd className="mt-0.5 font-mono tabular-nums text-zinc-400">
            {lastAlarmAt ? formatWib(lastAlarmAt) : "--"}
          </dd>
        </div>
        <div>
          <dt className="text-zinc-500">Terakhir mati</dt>
          <dd className="mt-0.5 font-mono tabular-nums text-zinc-400">
            {lastAlarmOffAt ? formatWib(lastAlarmOffAt) : "--"}
          </dd>
        </div>
        <div>
          <dt className="text-zinc-500">Durasi terakhir</dt>
          <dd className="mt-0.5 font-mono tabular-nums text-zinc-400">
            {lastDurationSeconds !== null ? `${lastDurationSeconds} detik` : "--"}
          </dd>
        </div>
      </dl>
    </article>
  );
}
