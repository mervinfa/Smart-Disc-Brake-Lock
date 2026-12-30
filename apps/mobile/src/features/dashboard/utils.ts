import type { DeviceCommand } from "@smart-disc-lock/shared";
import type { DeviceRow } from "@/lib/supabase";

export const OFFLINE_THRESHOLD_MS = 90_000;
export const PENDING_COMMAND_TTL_MS = 60_000;

export function isDeviceOnline(lastSeenAt: string | null, nowMs: number = Date.now()): boolean {
  if (!lastSeenAt) return false;
  const seen = Date.parse(lastSeenAt);
  if (Number.isNaN(seen)) return false;
  return nowMs - seen <= OFFLINE_THRESHOLD_MS;
}

export function isPendingCommandFresh(
  device: Pick<DeviceRow, "pending_command" | "pending_command_at">,
  expected?: DeviceCommand | DeviceCommand[],
  nowMs: number = Date.now()
): boolean {
  if (!device.pending_command || !device.pending_command_at) return false;
  if (expected) {
    const allowed = Array.isArray(expected) ? expected : [expected];
    if (!allowed.includes(device.pending_command)) return false;
  }
  const sentAt = Date.parse(device.pending_command_at);
  if (Number.isNaN(sentAt)) return false;
  return nowMs - sentAt < PENDING_COMMAND_TTL_MS;
}

export function formatDurationSeconds(totalSeconds: number | null): string {
  if (totalSeconds === null || totalSeconds < 0) return "-";
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs} detik`;
  return `${mins} m ${secs} d`;
}
