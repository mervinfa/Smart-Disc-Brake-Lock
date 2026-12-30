"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  ClipboardList,
  Filter,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
} from "lucide-react";
import { eventTypes, formatWib, type EventType } from "@smart-disc-lock/shared";
import { useDeviceLogsQuery } from "../hooks";
import {
  EVENT_BADGE_STYLES,
  formatDuration,
  shiftWibDate,
  toWibDateString,
} from "../utils";

export interface LogSectionProps {
  deviceId: string;
}

export function LogSection({ deviceId }: LogSectionProps) {
  const initialToday = useMemo(() => toWibDateString(), []);
  const [startDate, setStartDate] = useState<string>(() => shiftWibDate(initialToday, -6));
  const [endDate, setEndDate] = useState<string>(() => initialToday);
  const [selectedTypes, setSelectedTypes] = useState<EventType[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const logsQuery = useDeviceLogsQuery({
    deviceId,
    startDate,
    endDate,
    types: selectedTypes,
    q: searchQuery,
  });

  const rows = useMemo(
    () => logsQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [logsQuery.data]
  );

  function toggleType(type: EventType) {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]
    );
  }

  function applyPreset(daysBack: number) {
    const today = toWibDateString();
    setEndDate(today);
    setStartDate(shiftWibDate(today, -daysBack));
  }

  function resetFilters() {
    const today = toWibDateString();
    setEndDate(today);
    setStartDate(shiftWibDate(today, -6));
    setSelectedTypes([]);
    setSearchQuery("");
  }

  return (
    <section
      aria-labelledby="log-section-heading"
      className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <ClipboardList className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <h2 id="log-section-heading" className="text-lg font-bold text-zinc-100">
              Riwayat Aktivitas Perangkat
            </h2>
            <p className="text-xs text-zinc-400">
              Zona waktu WIB (UTC+7), rentang maksimal 92 hari inklusif.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-100"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              void logsQuery.refetch();
            }}
            aria-label="Muat ulang log"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-100"
          >
            <RefreshCw
              className={`h-4 w-4 ${logsQuery.isFetching ? "animate-spin" : ""}`}
              strokeWidth={2}
            />
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-3">
            <label
              htmlFor="log-start-date"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400"
            >
              <Calendar className="h-3.5 w-3.5" strokeWidth={2} />
              Tanggal Mulai (WIB)
            </label>
            <input
              id="log-start-date"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 font-mono text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="log-end-date"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400"
            >
              <Calendar className="h-3.5 w-3.5" strokeWidth={2} />
              Tanggal Akhir (WIB)
            </label>
            <input
              id="log-end-date"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 font-mono text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-6">
            <label
              htmlFor="log-search-query"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={2} />
              Cari Judul atau Keterangan
            </label>
            <input
              id="log-search-query"
              type="search"
              value={searchQuery}
              maxLength={100}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Contoh: SW-420, Terkunci, Auto-off"
              className="min-h-[44px] w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-zinc-400">Rentang cepat:</span>
          {[
            { label: "Hari Ini", days: 0 },
            { label: "7 Hari", days: 6 },
            { label: "30 Hari", days: 29 },
            { label: "90 Hari", days: 89 },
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

        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
            <Filter className="h-3.5 w-3.5" strokeWidth={2} />
            Filter Tipe Kejadian
          </p>
          <div className="flex flex-wrap gap-2">
            {eventTypes.map((type) => {
              const active = selectedTypes.includes(type);
              const badge = EVENT_BADGE_STYLES[type];
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleType(type)}
                  className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    active
                      ? badge.className
                      : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100"
                  }`}
                >
                  {badge.label}
                </button>
              );
            })}
          </div>
        </div>

        {logsQuery.validationError ? (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-600/15 p-3 text-xs font-medium text-rose-400"
          >
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2} />
            <span>{logsQuery.validationError}</span>
          </div>
        ) : null}
      </div>

      <div className="mt-5">
        {logsQuery.isLoading ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 p-10 text-zinc-400">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-400" strokeWidth={2} />
            <p className="mt-3 text-sm">Memuat riwayat aktivitas...</p>
          </div>
        ) : logsQuery.isError ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-600/15 p-5"
          >
            <p className="text-sm font-semibold text-rose-400">
              {logsQuery.error instanceof Error
                ? logsQuery.error.message
                : "Gagal memuat riwayat aktivitas."}
            </p>
            <button
              type="button"
              onClick={() => {
                void logsQuery.refetch();
              }}
              className="mt-3 inline-flex min-h-[44px] items-center rounded-xl bg-emerald-500 px-4 text-xs font-bold text-zinc-950"
            >
              Coba Lagi
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-10 text-center">
            <p className="text-sm font-semibold text-zinc-100">
              Tidak ada log aktivitas ditemukan
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Ubah rentang tanggal WIB, tipe kejadian, atau kata kunci pencarian Anda.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto rounded-xl border border-zinc-800 md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-zinc-800 bg-zinc-950 text-xs uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Waktu (WIB)</th>
                    <th className="px-4 py-3 font-semibold">Tipe</th>
                    <th className="px-4 py-3 font-semibold">Judul</th>
                    <th className="px-4 py-3 font-semibold">Keterangan</th>
                    <th className="px-4 py-3 font-semibold text-right">Durasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800 bg-zinc-900">
                  {rows.map((row) => {
                    const badge = EVENT_BADGE_STYLES[row.event_type];
                    return (
                      <tr key={row.id} className="hover:bg-zinc-950/60">
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-zinc-100">
                          {formatWib(row.occurred_at)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-zinc-100">{row.title}</td>
                        <td className="px-4 py-3 text-zinc-400">{row.description ?? "-"}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs text-zinc-400">
                          {formatDuration(row.duration_seconds)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <ul className="space-y-2.5 md:hidden">
              {rows.map((row) => {
                const badge = EVENT_BADGE_STYLES[row.event_type];
                return (
                  <li
                    key={row.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <span className="font-mono text-xs text-zinc-400">
                        {formatWib(row.occurred_at)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-zinc-100">{row.title}</p>
                    {row.description ? (
                      <p className="mt-1 text-xs text-zinc-400">{row.description}</p>
                    ) : null}
                    {row.duration_seconds !== null ? (
                      <p className="mt-1.5 font-mono text-xs text-zinc-500">
                        Durasi: {formatDuration(row.duration_seconds)}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            {logsQuery.hasNextPage ? (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  disabled={logsQuery.isFetchingNextPage}
                  onClick={() => {
                    void logsQuery.fetchNextPage();
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-5 text-sm font-semibold text-zinc-100 transition-colors hover:border-zinc-500 disabled:opacity-60"
                >
                  {logsQuery.isFetchingNextPage ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                      Memuat...
                    </>
                  ) : (
                    "Muat Lebih Banyak"
                  )}
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
