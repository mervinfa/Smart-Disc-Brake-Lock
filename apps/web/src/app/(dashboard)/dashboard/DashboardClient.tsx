"use client";

import type { DeviceCommand } from "@smart-disc-lock/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock, LogOut, Plus, Radio, Wifi, WifiOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AlarmStatusCard, EmergencyBanner, useSirenAudio } from "@/features/alarm";
import { BatteryCard } from "@/features/battery";
import { TriggerChart } from "@/features/charts";
import { DiscLock3D, LockStatusCard } from "@/features/lock";
import { LogSection } from "@/features/logs";
import { SimulationPanel, type SimulationState } from "@/features/simulation";
import { clearRealtimeTokenCache, createRealtimeClient } from "@/lib/realtime";
import type { ConnectionState, DeviceRow } from "@/lib/types";

export interface DashboardClientProps {
  initialDevices: DeviceRow[];
  userEmail: string;
}

interface AlarmSummary {
  lastAlarmAt: string | null;
  lastAlarmOffAt: string | null;
  lastDurationSeconds: number | null;
}

const OFFLINE_THRESHOLD_MS = 90_000;

export function DashboardClient({ initialDevices, userEmail }: DashboardClientProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const devicesQuery = useQuery({
    queryKey: ["devices"],
    queryFn: async (): Promise<DeviceRow[]> => {
      const res = await fetch("/api/devices", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal memuat perangkat");
      const body = (await res.json()) as { data: DeviceRow[] };
      return body.data;
    },
    initialData: initialDevices,
  });

  const devices = devicesQuery.data ?? [];
  const [selectedId, setSelectedId] = useState<string>(initialDevices[0]?.id ?? "");
  const activeDevice = useMemo(
    () => devices.find((d) => d.id === selectedId) ?? devices[0] ?? null,
    [devices, selectedId],
  );

  const summaryQuery = useQuery({
    queryKey: ["alarm-summary", activeDevice?.id ?? ""],
    enabled: Boolean(activeDevice?.id),
    queryFn: async (): Promise<AlarmSummary> => {
      const res = await fetch(`/api/devices/${activeDevice?.id}/summary`, { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal memuat ringkasan alarm");
      const body = (await res.json()) as { data: AlarmSummary };
      return body.data;
    },
  });

  const [connectionState, setConnectionState] = useState<ConnectionState>("connecting");
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [actionError, setActionError] = useState<string | null>(null);

  const [simActive, setSimActive] = useState(false);
  const [simState, setSimState] = useState<SimulationState>({
    isLocked: true,
    isAlarmActive: false,
    isProtectionEnabled: true,
    batteryPercent: 85,
    batteryVoltage: 4.05,
  });
  const [simAlarmStartMs, setSimAlarmStartMs] = useState<number | null>(null);

  const [newDeviceName, setNewDeviceName] = useState("");
  const [issuedKey, setIssuedKey] = useState<{ deviceId: string; deviceKey: string } | null>(
    null,
  );
  const [showRegisterForm, setShowRegisterForm] = useState(initialDevices.length === 0);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 5_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!activeDevice) return;
    const client = createRealtimeClient();
    if (!client) {
      setConnectionState("disconnected");
      return;
    }

    setConnectionState("connecting");
    const deviceChannel = client
      .channel(`device:${activeDevice.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "devices",
          filter: `id=eq.${activeDevice.id}`,
        },
        (payload) => {
          const updated = payload.new as DeviceRow;
          queryClient.setQueryData<DeviceRow[]>(["devices"], (prev) =>
            (prev ?? []).map((item) => (item.id === updated.id ? { ...item, ...updated } : item)),
          );
        },
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setConnectionState("connected");
          void queryClient.invalidateQueries({ queryKey: ["devices"] });
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setConnectionState("disconnected");
        } else {
          setConnectionState("connecting");
        }
      });

    const logsChannel = client
      .channel(`logs:${activeDevice.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "activity_logs",
          filter: `device_id=eq.${activeDevice.id}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey: ["logs", activeDevice.id] });
          void queryClient.invalidateQueries({ queryKey: ["trigger-series", activeDevice.id] });
          void queryClient.invalidateQueries({ queryKey: ["alarm-summary", activeDevice.id] });
        },
      )
      .subscribe();

    return () => {
      void client.removeChannel(deviceChannel);
      void client.removeChannel(logsChannel);
    };
  }, [activeDevice?.id, queryClient]);

  const commandMutation = useMutation({
    mutationFn: async ({ id, command }: { id: string; command: DeviceCommand }) => {
      setActionError(null);
      const res = await fetch(`/api/devices/${id}/commands`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command }),
      });
      const body = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      if (!res.ok) {
        throw new Error(body?.error?.message ?? "Gagal mengirim perintah");
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["devices"] });
    },
    onError: (err: Error) => {
      setActionError(err.message);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (deviceName: string) => {
      setActionError(null);
      const res = await fetch("/api/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceName }),
      });
      const body = (await res.json().catch(() => null)) as {
        data?: { deviceId: string; deviceKey: string };
        error?: { message?: string };
      } | null;
      if (!res.ok || !body?.data) {
        throw new Error(body?.error?.message ?? "Gagal mendaftarkan perangkat");
      }
      return body.data;
    },
    onSuccess: (data) => {
      setIssuedKey(data);
      setNewDeviceName("");
      setSelectedId(data.deviceId);
      setShowRegisterForm(false);
      void queryClient.invalidateQueries({ queryKey: ["devices"] });
    },
    onError: (err: Error) => {
      setActionError(err.message);
    },
  });

  const isOffline = useMemo(() => {
    if (simActive) return false;
    if (!activeDevice?.last_seen_at) return true;
    return nowMs - Date.parse(activeDevice.last_seen_at) > OFFLINE_THRESHOLD_MS;
  }, [activeDevice?.last_seen_at, nowMs, simActive]);

  const displayedLocked = simActive ? simState.isLocked : (activeDevice?.is_locked ?? false);
  const displayedAlarm = simActive
    ? simState.isAlarmActive
    : (activeDevice?.is_alarm_active ?? false);
  const displayedProtection = simActive
    ? simState.isProtectionEnabled
    : (activeDevice?.is_protection_enabled ?? true);
  const displayedBatteryPercent = simActive
    ? simState.batteryPercent
    : (activeDevice?.battery_percent ?? null);
  const displayedBatteryVoltage = simActive
    ? simState.batteryVoltage
    : (activeDevice?.battery_voltage ?? null);

  const waitingCommand = Boolean(
    !simActive &&
      (commandMutation.isPending ||
        (activeDevice?.pending_command &&
          activeDevice.pending_command_at &&
          nowMs - Date.parse(activeDevice.pending_command_at) < 60_000)),
  );

  const siren = useSirenAudio(displayedAlarm);

  const simElapsedSeconds =
    simActive && simAlarmStartMs ? Math.max(0, Math.floor((nowMs - simAlarmStartMs) / 1000)) : 0;

  async function handleLogout() {
    clearRealtimeTokenCache();
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function handleSilence() {
    if (simActive) {
      setSimState((prev) => ({ ...prev, isAlarmActive: false }));
      setSimAlarmStartMs(null);
      return;
    }
    if (!activeDevice) return;
    commandMutation.mutate({ id: activeDevice.id, command: "MATIKAN_ALARM" });
  }

  function handleToggleProtection() {
    if (simActive) {
      setSimState((prev) => ({
        ...prev,
        isProtectionEnabled: !prev.isProtectionEnabled,
        isAlarmActive: !prev.isProtectionEnabled ? prev.isAlarmActive : false,
      }));
      return;
    }
    if (!activeDevice) return;
    commandMutation.mutate({
      id: activeDevice.id,
      command: activeDevice.is_protection_enabled ? "SET_PROTECTION_OFF" : "SET_PROTECTION_ON",
    });
  }

  const badgeTone =
    connectionState === "connected"
      ? "border-sky-500/40 bg-sky-500/15 text-sky-400"
      : connectionState === "connecting"
        ? "border-amber-500/40 bg-amber-500/15 text-amber-400"
        : "border-rose-500/40 bg-rose-600/15 text-rose-400";

  const badgeLabel =
    connectionState === "connected"
      ? "Realtime Terhubung"
      : connectionState === "connecting"
        ? "Menghubungkan"
        : "Realtime Terputus";

  return (
    <div className="relative mx-auto min-h-screen w-full max-w-6xl space-y-5 overflow-x-clip px-4 py-6">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="anim-ambient absolute -left-20 top-0 h-80 w-80 rounded-full bg-emerald-500/8 blur-3xl" />
        <div className="anim-ambient absolute right-0 top-1/3 h-96 w-96 rounded-full bg-sky-500/6 blur-3xl [animation-delay:4s]" />
      </div>

      <header className="glass-panel anim-fade-up flex flex-col gap-4 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950">
            <Lock className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-zinc-100">Smart Disc Lock</h1>
            <p className="font-mono text-xs text-zinc-400">{userEmail}</p>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium ${badgeTone}`}
          >
            <Radio className="h-3.5 w-3.5" strokeWidth={2} />
            {badgeLabel}
          </span>

          {activeDevice && (
            <span
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium ${
                isOffline
                  ? "border-rose-500/40 bg-rose-600/15 text-rose-400"
                  : "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
              }`}
            >
              {isOffline ? (
                <WifiOff className="h-3.5 w-3.5" strokeWidth={2} />
              ) : (
                <Wifi className="h-3.5 w-3.5" strokeWidth={2} />
              )}
              {isOffline ? "Perangkat Offline" : "Perangkat Online"}
            </span>
          )}

          <Link
            href="/about"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-400 hover:border-zinc-700 hover:text-zinc-100"
          >
            About
          </Link>

          <Link
            href="/download"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-400 hover:border-zinc-700 hover:text-zinc-100"
          >
            Download APK
          </Link>

          <button
            type="button"
            onClick={() => setShowRegisterForm((v) => !v)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-xs font-semibold text-zinc-100 hover:border-emerald-500"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            Tambah Perangkat
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-xs font-semibold text-zinc-400 hover:border-rose-500 hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" strokeWidth={2} />
            Keluar
          </button>
        </div>
      </header>

      {actionError && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-600/15 px-4 py-3 text-sm text-rose-400">
          {actionError}
        </div>
      )}

      {issuedKey && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
          <p className="text-sm font-semibold text-amber-400">
            Simpan Device API Key ini sekarang (hanya ditampilkan satu kali)
          </p>
          <p className="mt-2 font-mono text-xs text-zinc-100">
            DEVICE_ID: {issuedKey.deviceId}
          </p>
          <p className="mt-1 break-all font-mono text-xs text-zinc-100">
            DEVICE_API_KEY: {issuedKey.deviceKey}
          </p>
          <button
            type="button"
            onClick={() => setIssuedKey(null)}
            className="mt-3 min-h-[44px] rounded-lg border border-amber-500/40 px-4 text-xs font-semibold text-amber-400 hover:bg-amber-500/20"
          >
            Sudah Disimpan
          </button>
        </div>
      )}

      {showRegisterForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newDeviceName.trim()) return;
            registerMutation.mutate(newDeviceName.trim());
          }}
          className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label htmlFor="deviceName" className="block text-xs font-medium text-zinc-400">
              Nama perangkat baru
            </label>
            <input
              id="deviceName"
              type="text"
              maxLength={50}
              placeholder="Contoh: Motor Kampus"
              value={newDeviceName}
              onChange={(e) => setNewDeviceName(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-100 outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            disabled={registerMutation.isPending}
            className="min-h-[44px] rounded-lg bg-emerald-500 px-5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            {registerMutation.isPending ? "Mendaftarkan..." : "Daftarkan"}
          </button>
        </form>
      )}

      <EmergencyBanner
        visible={displayedAlarm}
        waiting={waitingCommand}
        elapsedSeconds={simElapsedSeconds}
        onSilence={handleSilence}
      />

      {devices.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {devices.map((device) => (
            <button
              key={device.id}
              type="button"
              onClick={() => setSelectedId(device.id)}
              className={`min-h-[44px] rounded-lg border px-4 text-sm font-medium transition ${
                activeDevice?.id === device.id
                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-400"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              {device.device_name}
            </button>
          ))}
        </div>
      )}

      {!activeDevice && !simActive ? (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center">
          <p className="text-base font-semibold text-zinc-100">Belum ada perangkat terdaftar</p>
          <p className="mt-1 text-sm text-zinc-400">
            Daftarkan perangkat Smart Disc Lock atau aktifkan Mode Simulasi untuk mencoba antarmuka.
          </p>
        </section>
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <DiscLock3D
              initialMode={
                displayedAlarm ? "alarm" : displayedLocked ? "locked" : "unlocked"
              }
              showControls={false}
              heightClassName="h-[300px] sm:h-[340px]"
            />
          </div>
          <div className="grid gap-4 lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2">
              <LockStatusCard
                isLocked={displayedLocked}
                isOffline={isOffline}
                updatedAt={activeDevice?.updated_at ?? null}
              />
              <BatteryCard
                percent={displayedBatteryPercent}
                voltage={displayedBatteryVoltage}
              />
            </div>
            <AlarmStatusCard
              isAlarmActive={displayedAlarm}
              isProtectionEnabled={displayedProtection}
              waitingCommand={waitingCommand}
              audioEnabled={siren.enabled}
              isTestingAudio={siren.isTesting}
              lastAlarmAt={summaryQuery.data?.lastAlarmAt ?? null}
              lastAlarmOffAt={summaryQuery.data?.lastAlarmOffAt ?? null}
              lastDurationSeconds={summaryQuery.data?.lastDurationSeconds ?? null}
              onToggleProtection={handleToggleProtection}
              onToggleAudio={siren.toggleEnabled}
              onTestSound={siren.playTest}
            />
          </div>
        </div>
      )}

      <SimulationPanel
        active={simActive}
        state={simState}
        onToggleActive={() => {
          setSimActive((prev) => !prev);
          setSimAlarmStartMs(null);
        }}
        onChange={(next) => setSimState((prev) => ({ ...prev, ...next }))}
        onTriggerVibration={() => {
          if (!simState.isLocked || !simState.isProtectionEnabled) return;
          setSimState((prev) => ({ ...prev, isAlarmActive: true }));
          setSimAlarmStartMs(Date.now());
        }}
        onTimeoutAlarm={() => {
          setSimState((prev) => ({ ...prev, isAlarmActive: false }));
          setSimAlarmStartMs(null);
        }}
      />

      {activeDevice && (
        <div className="grid gap-4 lg:grid-cols-2">
          <TriggerChart deviceId={activeDevice.id} />
          <LogSection deviceId={activeDevice.id} />
        </div>
      )}
    </div>
  );
}
