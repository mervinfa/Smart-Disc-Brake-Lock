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
    <article className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-zinc-400">Alarm dan proteksi</p>
        {isAlarmActive ? (
          <ShieldAlert className="h-[18px] w-[18px] text-rose-400" strokeWidth={1.75} />
        ) : (
          <ShieldCheck className="h-[18px] w-[18px] text-zinc-400" strokeWidth={1.75} />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={`inline-block h-2 w-2 rounded-full ${
            isAlarmActive ? "bg-rose-500" : "bg-emerald-500"
          }`}
        />
        <span
          className={`text-2xl font-semibold tracking-tight ${
            isAlarmActive ? "text-rose-400" : "text-zinc-100"
          }`}
        >
          {isAlarmActive ? "Bahaya" : "Aman"}
        </span>
        {waitingCommand && (
          <span className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-xs text-amber-400">
            Menunggu perangkat
          </span>
        )}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <button
          type="button"
          onClick={onToggleProtection}
          disabled={waitingCommand}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-3 text-xs font-medium transition disabled:opacity-60 ${
            isProtectionEnabled
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/15"
              : "border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-zinc-600 hover:text-zinc-100"
          }`}
        >
          Proteksi: {isProtectionEnabled ? "ON" : "OFF"}
        </button>

        <button
          type="button"
          onClick={onToggleAudio}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-3 text-xs font-medium transition ${
            audioEnabled
              ? "border-sky-500/40 bg-sky-500/10 text-sky-400 hover:bg-sky-500/15"
              : "border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-zinc-600 hover:text-zinc-100"
          }`}
        >
          {audioEnabled ? (
            <Volume2 className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <VolumeX className="h-4 w-4" strokeWidth={1.75} />
          )}
          Sirine web: {audioEnabled ? "ON" : "OFF"}
        </button>

        <button
          type="button"
          onClick={onTestSound}
          className="min-h-[44px] rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-xs font-medium text-amber-400 transition hover:border-amber-500/50 hover:bg-amber-500/10"
        >
          {isTestingAudio ? "Memutar..." : "Tes bunyi"}
        </button>
      </div>

      <dl className="mt-4 grid gap-3 border-t border-zinc-800 pt-4 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-zinc-500">Terakhir nyala</dt>
          <dd className="mt-1 font-mono tabular-nums text-zinc-400">
            {lastAlarmAt ? formatWib(lastAlarmAt) : "--"}
          </dd>
        </div>
        <div>
          <dt className="text-zinc-500">Terakhir mati</dt>
          <dd className="mt-1 font-mono tabular-nums text-zinc-400">
            {lastAlarmOffAt ? formatWib(lastAlarmOffAt) : "--"}
          </dd>
        </div>
        <div>
          <dt className="text-zinc-500">Durasi terakhir</dt>
          <dd className="mt-1 font-mono tabular-nums text-zinc-400">
            {lastDurationSeconds !== null ? `${lastDurationSeconds} detik` : "--"}
          </dd>
        </div>
      </dl>
    </article>
  );
}
