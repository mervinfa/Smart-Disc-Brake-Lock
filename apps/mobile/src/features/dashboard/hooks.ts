import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  registerDeviceSchema,
  sendCommandSchema,
  type DeviceCommand,
} from "@smart-disc-lock/shared";
import {
  DEVICE_SELECT_COLUMNS,
  getSupabaseClient,
  type ActivityLogRow,
  type DeviceRow,
  type RegisterDeviceResult,
} from "@/lib/supabase";
import { isDeviceOnline } from "./utils";

export type RealtimeConnectionState = "connected" | "connecting" | "disconnected";

export const deviceKeys = {
  all: ["devices"] as const,
  summary: (deviceId: string) => ["device-summary", deviceId] as const,
};

export function useDevices() {
  return useQuery({
    queryKey: deviceKeys.all,
    queryFn: async (): Promise<DeviceRow[]> => {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("devices")
        .select(DEVICE_SELECT_COLUMNS)
        .order("updated_at", { ascending: false });

      if (error) {
        throw new Error("Gagal memuat daftar perangkat.");
      }
      return (data ?? []) as DeviceRow[];
    },
  });
}

export interface DeviceActivitySummary {
  lastLockChangedAt: string | null;
  lastAlarmOnAt: string | null;
  lastAlarmOffAt: string | null;
  lastAlarmDurationSeconds: number | null;
}

export function useDeviceSummary(deviceId: string | null) {
  return useQuery({
    queryKey: deviceKeys.summary(deviceId ?? "none"),
    enabled: Boolean(deviceId),
    queryFn: async (): Promise<DeviceActivitySummary> => {
      if (!deviceId) {
        return {
          lastLockChangedAt: null,
          lastAlarmOnAt: null,
          lastAlarmOffAt: null,
          lastAlarmDurationSeconds: null,
        };
      }

      const supabase = getSupabaseClient();
      const [lockRes, alarmOnRes, alarmOffRes] = await Promise.all([
        supabase
          .from("activity_logs")
          .select("id, device_id, event_type, title, description, duration_seconds, occurred_at")
          .eq("device_id", deviceId)
          .in("event_type", ["LOCKED", "UNLOCKED"])
          .order("occurred_at", { ascending: false })
          .limit(1),
        supabase
          .from("activity_logs")
          .select("id, device_id, event_type, title, description, duration_seconds, occurred_at")
          .eq("device_id", deviceId)
          .eq("event_type", "ALARM_ON")
          .order("occurred_at", { ascending: false })
          .limit(1),
        supabase
          .from("activity_logs")
          .select("id, device_id, event_type, title, description, duration_seconds, occurred_at")
          .eq("device_id", deviceId)
          .eq("event_type", "ALARM_OFF")
          .order("occurred_at", { ascending: false })
          .limit(1),
      ]);

      if (lockRes.error || alarmOnRes.error || alarmOffRes.error) {
        throw new Error("Gagal memuat ringkasan kejadian.");
      }

      const lockRow = (lockRes.data?.[0] ?? null) as ActivityLogRow | null;
      const alarmOnRow = (alarmOnRes.data?.[0] ?? null) as ActivityLogRow | null;
      const alarmOffRow = (alarmOffRes.data?.[0] ?? null) as ActivityLogRow | null;

      return {
        lastLockChangedAt: lockRow?.occurred_at ?? null,
        lastAlarmOnAt: alarmOnRow?.occurred_at ?? null,
        lastAlarmOffAt: alarmOffRow?.occurred_at ?? null,
        lastAlarmDurationSeconds: alarmOffRow?.duration_seconds ?? null,
      };
    },
  });
}

export function useSendDeviceCommand() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: { deviceId: string; command: DeviceCommand }) => {
      const parsed = sendCommandSchema.parse({ command: input.command });
      const supabase = getSupabaseClient();
      const { error } = await supabase.rpc("send_device_command", {
        p_device_id: input.deviceId,
        p_command: parsed.command,
      });

      if (error) {
        if (error.message.includes("RATE_LIMITED")) {
          throw new Error("Terlalu banyak perintah. Tunggu sebentar lalu coba lagi.");
        }
        throw new Error("Gagal mengirim perintah ke perangkat.");
      }
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: deviceKeys.all });
    },
  });
}

export function useRegisterDevice() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: { deviceName: string }): Promise<RegisterDeviceResult> => {
      const parsed = registerDeviceSchema.parse({ deviceName: input.deviceName });
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.rpc("register_device", {
        p_device_name: parsed.deviceName,
      });

      if (error) {
        if (error.message.includes("RATE_LIMITED")) {
          throw new Error("Batas registrasi perangkat tercapai. Coba lagi nanti.");
        }
        throw new Error("Gagal mendaftarkan perangkat baru.");
      }

      const row = (Array.isArray(data) ? data[0] : data) as RegisterDeviceResult | null;
      if (!row || !row.new_device_id || !row.device_key) {
        throw new Error("Respons registrasi perangkat tidak lengkap.");
      }
      return row;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: deviceKeys.all });
    },
  });
}

export function useDeviceRealtime(deviceId: string | null): RealtimeConnectionState {
  const qc = useQueryClient();
  const [status, setStatus] = useState<RealtimeConnectionState>("connecting");

  useEffect(() => {
    if (!deviceId) {
      setStatus("disconnected");
      return;
    }

    const supabase = getSupabaseClient();
    setStatus("connecting");
    let wasDisconnected = false;

    const deviceChannel = supabase
      .channel(`device:${deviceId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "devices",
          filter: `id=eq.${deviceId}`,
        },
        (payload) => {
          const updated = payload.new as Partial<DeviceRow>;
          if (!updated.id) return;
          qc.setQueryData<DeviceRow[]>(deviceKeys.all, (prev) => {
            if (!prev) return prev;
            return prev.map((d) =>
              d.id === updated.id
                ? {
                    ...d,
                    device_name: updated.device_name ?? d.device_name,
                    is_locked: updated.is_locked ?? d.is_locked,
                    is_alarm_active: updated.is_alarm_active ?? d.is_alarm_active,
                    is_protection_enabled:
                      updated.is_protection_enabled ?? d.is_protection_enabled,
                    battery_percent:
                      updated.battery_percent !== undefined
                        ? updated.battery_percent
                        : d.battery_percent,
                    battery_voltage:
                      updated.battery_voltage !== undefined
                        ? updated.battery_voltage
                        : d.battery_voltage,
                    pending_command:
                      updated.pending_command !== undefined
                        ? updated.pending_command
                        : d.pending_command,
                    pending_command_at:
                      updated.pending_command_at !== undefined
                        ? updated.pending_command_at
                        : d.pending_command_at,
                    last_seen_at:
                      updated.last_seen_at !== undefined ? updated.last_seen_at : d.last_seen_at,
                    updated_at: updated.updated_at ?? d.updated_at,
                  }
                : d
            );
          });
        }
      )
      .subscribe((channelStatus) => {
        if (channelStatus === "SUBSCRIBED") {
          setStatus("connected");
          if (wasDisconnected) {
            wasDisconnected = false;
            void qc.invalidateQueries({ queryKey: deviceKeys.all });
            void qc.invalidateQueries({ queryKey: deviceKeys.summary(deviceId) });
            void qc.invalidateQueries({ queryKey: ["logs", deviceId] });
            void qc.invalidateQueries({ queryKey: ["trigger-series", deviceId] });
          }
        } else if (
          channelStatus === "CLOSED" ||
          channelStatus === "CHANNEL_ERROR" ||
          channelStatus === "TIMED_OUT"
        ) {
          wasDisconnected = true;
          setStatus("disconnected");
        } else {
          setStatus("connecting");
        }
      });

    const logsChannel = supabase
      .channel(`logs:${deviceId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "activity_logs",
          filter: `device_id=eq.${deviceId}`,
        },
        () => {
          void qc.invalidateQueries({ queryKey: deviceKeys.summary(deviceId) });
          void qc.invalidateQueries({ queryKey: ["logs", deviceId] });
          void qc.invalidateQueries({ queryKey: ["trigger-series", deviceId] });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(deviceChannel);
      void supabase.removeChannel(logsChannel);
    };
  }, [deviceId, qc]);

  return status;
}

export function useOnlineStatus(lastSeenAt: string | null): boolean {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    setNowMs(Date.now());
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 5_000);
    return () => clearInterval(interval);
  }, [lastSeenAt]);

  return isDeviceOnline(lastSeenAt, nowMs);
}
