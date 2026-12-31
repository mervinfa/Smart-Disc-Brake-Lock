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
    <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-medium text-zinc-100">Mode simulasi</h2>
          <p className="mt-1 text-xs text-zinc-400">
            Uji tampilan di browser tanpa menulis ke database.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleActive}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 text-xs font-medium transition ${
            active
              ? "border-indigo-600/60 bg-indigo-600/15 text-indigo-400 hover:bg-indigo-600/25"
              : "border-zinc-700 bg-zinc-950 text-zinc-100 hover:border-indigo-400/60 hover:text-indigo-400"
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
        <div className="mt-4 grid gap-2.5 border-t border-zinc-800 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onChange({ isLocked: !state.isLocked })}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-100 transition hover:border-zinc-600"
          >
            <Lock className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
            {state.isLocked ? "Buka kunci" : "Pasang kunci"}
          </button>

          <button
            type="button"
            onClick={onTriggerVibration}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-100 transition hover:border-zinc-600"
          >
            <Activity className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
            Picu getaran
          </button>

          <button
            type="button"
            onClick={onTimeoutAlarm}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-100 transition hover:border-zinc-600"
          >
            <ShieldOff className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
            Timeout 15 detik
          </button>

          <div className="flex min-h-[48px] flex-col justify-center rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <BatteryCharging className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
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
              aria-label="Simulasi persentase baterai"
              className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-sm bg-zinc-800 accent-indigo-600"
            />
          </div>
        </div>
      )}
    </section>
  );
}
