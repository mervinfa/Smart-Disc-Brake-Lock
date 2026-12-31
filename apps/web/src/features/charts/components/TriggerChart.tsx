"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertCircle, BarChart3, Calendar, Loader2, RefreshCw } from "lucide-react";
import { colors, formatWib } from "@smart-disc-lock/shared";
import { useTriggerSeriesQuery } from "../hooks";
import type { ChartDatum, ChartMode, RawScatterPoint } from "../types";
import {
  laneToLabel,
  mapRawItemsToScatterSeries,
  shiftWibDate,
  toWibDateString,
  transformTriggerSeries,
} from "../utils";

export interface TriggerChartProps {
  deviceId: string;
  startDate?: string;
  endDate?: string;
}

interface CustomTickProps {
  x?: number;
  y?: number;
  payload?: {
    value: string | number;
  };
}

function TwoLineWibTick({ x = 0, y = 0, payload }: CustomTickProps) {
  const value = payload?.value;
  const raw =
    typeof value === "number" ? formatWib(value) : typeof value === "string" ? value : "";
  const lastSpace = raw.lastIndexOf(" ");
  const dateLine = lastSpace === -1 ? raw : raw.slice(0, lastSpace);
  const timeLine = lastSpace === -1 ? "" : raw.slice(lastSpace + 1);

  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={12}
        textAnchor="middle"
        fill={colors.zinc[400]}
        fontSize={10}
        fontFamily="var(--font-jetbrains), monospace"
      >
        {dateLine}
      </text>
      {timeLine ? (
        <text
          x={0}
          y={0}
          dy={25}
          textAnchor="middle"
          fill={colors.zinc[500]}
          fontSize={10}
          fontFamily="var(--font-jetbrains), monospace"
        >
          {timeLine}
        </text>
      ) : null}
    </g>
  );
}

interface BucketTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{
    payload?: ChartDatum;
  }>;
  mode: ChartMode;
}

function BucketTriggerTooltip({ active, payload, mode }: BucketTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload;
  if (!datum) return null;

  const heading =
    mode === "hour" ? "Awal Bucket Jam (WIB)" : "Awal Bucket Hari (WIB)";

  return (
    <div className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 shadow-lg">
      <p className="text-xs font-medium text-zinc-400">{heading}</p>
      <p className="mt-0.5 font-mono text-xs font-bold text-zinc-100">{datum.fullWib}</p>
      <div className="mt-2 space-y-1 font-mono text-xs">
        <p className="text-emerald-400">Terkunci (LOCKED): {datum.locked}</p>
        <p className="text-sky-400">Terbuka (UNLOCKED): {datum.unlocked}</p>
        <p className="text-rose-400">Alarm (ALARM_ON): {datum.alarmOn}</p>
      </div>
    </div>
  );
}

interface RawTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{
    payload?: RawScatterPoint;
  }>;
}

function RawScatterTooltip({ active, payload }: RawTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  const eventLabel =
    point.eventType === "LOCKED"
      ? "Terkunci (LOCKED)"
      : point.eventType === "UNLOCKED"
        ? "Terbuka (UNLOCKED)"
        : "Alarm Menyala (ALARM_ON)";

  const eventTone =
    point.eventType === "LOCKED"
      ? "text-emerald-400"
      : point.eventType === "UNLOCKED"
        ? "text-sky-400"
        : "text-rose-400";

  return (
    <div className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 shadow-lg">
      <p className="text-xs font-medium text-zinc-400">Waktu Kejadian (WIB)</p>
      <p className="mt-0.5 font-mono text-xs font-bold text-zinc-100">{point.fullWib}</p>
      <p className={`mt-2 font-mono text-xs font-semibold ${eventTone}`}>{eventLabel}</p>
      <p className="mt-1 text-xs font-medium text-zinc-100">{point.title}</p>
      {point.description ? (
        <p className="mt-0.5 text-xs text-zinc-400">{point.description}</p>
      ) : null}
    </div>
  );
}

export function TriggerChart({
  deviceId,
  startDate: controlledStartDate,
  endDate: controlledEndDate,
}: TriggerChartProps) {
  const initialToday = useMemo(() => toWibDateString(), []);
  const [internalStartDate, setInternalStartDate] = useState<string>(() =>
    shiftWibDate(initialToday, -6)
  );
  const [internalEndDate, setInternalEndDate] = useState<string>(() => initialToday);

  const isControlled =
    controlledStartDate !== undefined && controlledEndDate !== undefined;
  const startDate = isControlled ? controlledStartDate : internalStartDate;
  const endDate = isControlled ? controlledEndDate : internalEndDate;

  const seriesQuery = useTriggerSeriesQuery({
    deviceId,
    startDate,
    endDate,
  });

  const mode: ChartMode = seriesQuery.data?.mode ?? "hour";
  const truncated = seriesQuery.data?.truncated ?? false;

  const chartData = useMemo(
    () => (seriesQuery.data ? transformTriggerSeries(seriesQuery.data) : []),
    [seriesQuery.data]
  );

  const scatterSeries = useMemo(
    () =>
      seriesQuery.data?.mode === "raw"
        ? mapRawItemsToScatterSeries(seriesQuery.data.items ?? [])
        : { locked: [], unlocked: [], alarmOn: [] },
    [seriesQuery.data]
  );

  const hasRawPoints =
    scatterSeries.locked.length +
      scatterSeries.unlocked.length +
      scatterSeries.alarmOn.length >
    0;

  function applyPreset(daysBack: number) {
    const today = toWibDateString();
    setInternalEndDate(today);
    setInternalStartDate(shiftWibDate(today, -daysBack));
  }

  const modeLabel =
    mode === "raw"
      ? "Titik per kejadian (1 sampai 2 hari)"
      : mode === "hour"
        ? "Batang agregasi per jam WIB (3 sampai 14 hari)"
        : "Batang agregasi per hari WIB (15 sampai 92 hari)";

  const isEmpty = mode === "raw" ? !hasRawPoints : chartData.length === 0;

  return (
    <section
      aria-labelledby="trigger-chart-heading"
      className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <BarChart3 className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <h2 id="trigger-chart-heading" className="text-lg font-bold text-zinc-100">
              Grafik Aktivitas dan Trigger
            </h2>
            <p className="text-xs text-zinc-400">{modeLabel}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            void seriesQuery.refetch();
          }}
          aria-label="Muat ulang grafik"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-100"
        >
          <RefreshCw
            className={`h-4 w-4 ${seriesQuery.isFetching ? "animate-spin" : ""}`}
            strokeWidth={2}
          />
        </button>
      </div>

      {!isControlled ? (
        <div className="mt-4 space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="chart-start-date"
                className="mb-1 flex items-center gap-1 text-xs text-zinc-400"
              >
                <Calendar className="h-3.5 w-3.5" strokeWidth={2} />
                Mulai (WIB)
              </label>
              <input
                id="chart-start-date"
                type="date"
                value={internalStartDate}
                onChange={(event) => setInternalStartDate(event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 font-mono text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="chart-end-date"
                className="mb-1 flex items-center gap-1 text-xs text-zinc-400"
              >
                <Calendar className="h-3.5 w-3.5" strokeWidth={2} />
                Sampai (WIB)
              </label>
              <input
                id="chart-end-date"
                type="date"
                value={internalEndDate}
                onChange={(event) => setInternalEndDate(event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 font-mono text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: "2 Hari", days: 1 },
              { label: "7 Hari", days: 6 },
              { label: "30 Hari", days: 29 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.days)}
                className="min-h-[44px] rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs font-medium text-zinc-100 transition-colors hover:border-zinc-700"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {seriesQuery.validationError ? (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-600/15 p-3 text-xs font-medium text-rose-400"
        >
          <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2} />
          <span>{seriesQuery.validationError}</span>
        </div>
      ) : null}

      {truncated ? (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 p-3 text-xs font-medium text-amber-400"
        >
          <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2} />
          <span>
            Data terpotong pada 1000 kejadian. Persempit rentang tanggal untuk melihat seluruh
            detail.
          </span>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
        <span className="inline-flex items-center gap-1.5 text-zinc-100">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          Terkunci (LOCKED)
        </span>
        <span className="inline-flex items-center gap-1.5 text-zinc-100">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
          Terbuka (UNLOCKED)
        </span>
        <span className="inline-flex items-center gap-1.5 text-zinc-100">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
          Alarm Menyala (ALARM_ON)
        </span>
      </div>

      <div className="mt-4">
        {seriesQuery.isLoading ? (
          <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-400" strokeWidth={2} />
            <p className="mt-3 text-sm">Memuat grafik aktivitas...</p>
          </div>
        ) : seriesQuery.isError ? (
          <div
            role="alert"
            className="flex h-72 flex-col items-center justify-center rounded-xl border border-rose-500/40 bg-rose-600/15 p-5 text-center"
          >
            <p className="text-sm font-semibold text-rose-400">
              {seriesQuery.error instanceof Error
                ? seriesQuery.error.message
                : "Gagal memuat data grafik aktivitas."}
            </p>
            <button
              type="button"
              onClick={() => {
                void seriesQuery.refetch();
              }}
              className="mt-3 inline-flex min-h-[44px] items-center rounded-xl bg-emerald-500 px-4 text-xs font-bold text-zinc-950"
            >
              Coba Lagi
            </button>
          </div>
        ) : isEmpty ? (
          <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-center">
            <p className="text-sm font-semibold text-zinc-100">
              Belum ada data trigger pada rentang ini
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Tidak ada kejadian LOCKED, UNLOCKED, atau ALARM_ON yang tercatat.
            </p>
          </div>
        ) : mode === "raw" ? (
          <div className="h-80 w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 12, right: 16, left: 0, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.zinc[800]} />
                <XAxis
                  type="number"
                  dataKey="x"
                  domain={["dataMin", "dataMax"]}
                  stroke={colors.zinc[700]}
                  tick={<TwoLineWibTick />}
                  height={44}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  domain={[0.5, 3.5]}
                  ticks={[1, 2, 3]}
                  tickFormatter={(value: number) => laneToLabel(value)}
                  width={76}
                  stroke={colors.zinc[700]}
                  tick={{
                    fill: colors.zinc[400],
                    fontSize: 10,
                    fontFamily: "var(--font-jetbrains), monospace",
                  }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3", stroke: colors.zinc[700] }}
                  content={<RawScatterTooltip />}
                />
                <Scatter
                  name="Terkunci (LOCKED)"
                  data={scatterSeries.locked}
                  fill={colors.emerald[500]}
                />
                <Scatter
                  name="Terbuka (UNLOCKED)"
                  data={scatterSeries.unlocked}
                  fill={colors.sky[500]}
                />
                <Scatter
                  name="Alarm Menyala (ALARM_ON)"
                  data={scatterSeries.alarmOn}
                  fill={colors.rose[500]}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-80 w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 12, right: 12, left: 0, bottom: 28 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={colors.zinc[800]} vertical={false} />
                <XAxis
                  dataKey="fullWib"
                  stroke={colors.zinc[700]}
                  tick={<TwoLineWibTick />}
                  interval="preserveStartEnd"
                  height={44}
                />
                <YAxis
                  allowDecimals={false}
                  stroke={colors.zinc[700]}
                  tick={{
                    fill: colors.zinc[400],
                    fontSize: 11,
                    fontFamily: "var(--font-jetbrains), monospace",
                  }}
                />
                <Tooltip
                  cursor={{ fill: colors.zinc[800], opacity: 0.4 }}
                  content={<BucketTriggerTooltip mode={mode} />}
                />
                <Bar
                  dataKey="locked"
                  name="Terkunci (LOCKED)"
                  fill={colors.emerald[500]}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="unlocked"
                  name="Terbuka (UNLOCKED)"
                  fill={colors.sky[500]}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="alarmOn"
                  name="Alarm Menyala (ALARM_ON)"
                  fill={colors.rose[500]}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
