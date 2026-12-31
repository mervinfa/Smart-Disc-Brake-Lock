"use client";

import { Activity, BatteryCharging, Lock, ShieldOff, X } from "lucide-react";

export interface SimulationState {
  isLocked: boolean;
  isAlarmActive: boolean;
  isProtectionEnabled: boolean;
  batteryPercent: number;
  batteryVoltage: number;
}

export interface SimulationPanelProps {
  active: boolean;
  state: SimulationState;
  onToggleActive: () => void;
  onChange: (next: Partial<SimulationState>) => void;
  onTriggerVibration: () => void;
  onTimeoutAlarm: () => void;
}

export function SimulationPanel({
  active,
  state,
  onToggleActive,
  onChange,
  onTriggerVibration,
  onTimeoutAlarm,
}: SimulationPanelProps) {
  return (
    <section className="glass-panel rounded-xl border-indigo-600/40 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-indigo-400">Panel mode simulasi</h2>
          <p className="mt-1 text-xs text-zinc-400">
            Hanya mengubah state lokal di browser, tidak menulis ke database.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleActive}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-sm font-semibold transition duration-200 ${
            active
              ? "bg-indigo-600 text-zinc-100 hover:bg-indigo-400 hover:text-zinc-950"
              : "border border-indigo-600/60 bg-indigo-600/15 text-indigo-400 hover:bg-indigo-600/25"
          }`}
        >
          {active ? (
            <>
              <X className="h-4 w-4" strokeWidth={1.75} />
              Matikan simulasi
            </>
          ) : (
            "Aktifkan simulasi"
          )}
        </button>
      </div>

      {active && (
        <div className="mt-4 grid gap-3 border-t border-zinc-800/80 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onChange({ isLocked: !state.isLocked })}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 text-sm font-medium text-zinc-100 transition hover:border-indigo-400"
          >
            <Lock className="h-4 w-4" strokeWidth={1.75} />
            {state.isLocked ? "Buka kunci" : "Pasang kunci"}
          </button>

          <button
            type="button"
            onClick={onTriggerVibration}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-rose-500/40 bg-rose-600/15 px-3 text-sm font-medium text-rose-400 transition hover:bg-rose-600/25"
          >
            <Activity className="h-4 w-4" strokeWidth={1.75} />
            Simulasi getaran
          </button>

          <button
            type="button"
            onClick={onTimeoutAlarm}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 text-sm font-medium text-amber-400 transition hover:bg-amber-500/25"
          >
            <ShieldOff className="h-4 w-4" strokeWidth={1.75} />
            Timeout 15 detik
          </button>

          <div className="flex flex-col justify-center rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <BatteryCharging className="h-3.5 w-3.5" strokeWidth={1.75} />
                Baterai
              </span>
              <span className="font-mono tabular-nums text-zinc-100">
                {state.batteryPercent}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={state.batteryPercent}
              onChange={(e) => {
                const percent = Number(e.target.value);
                const voltage = Number((3.2 + percent / 100).toFixed(2));
                onChange({ batteryPercent: percent, batteryVoltage: voltage });
              }}
              className="mt-1.5 accent-indigo-600"
            />
          </div>
        </div>
      )}
    </section>
  );
}
