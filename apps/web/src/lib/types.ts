import type { DeviceCommand, EventType } from "@smart-disc-lock/shared";

export const DEVICE_COLUMNS =
  "id, owner_id, device_name, is_locked, is_alarm_active, is_protection_enabled, battery_percent, battery_voltage, pending_command, pending_command_at, last_seen_at, updated_at" as const;

export interface DeviceRow {
  id: string;
  owner_id: string;
  device_name: string;
  is_locked: boolean;
  is_alarm_active: boolean;
  is_protection_enabled: boolean;
  battery_percent: number | null;
  battery_voltage: number | null;
  pending_command: DeviceCommand | null;
  pending_command_at: string | null;
  last_seen_at: string | null;
  updated_at: string;
}

export interface ActivityLogRow {
  id: string;
  device_id: string;
  event_type: EventType;
  title: string;
  description: string | null;
  duration_seconds: number | null;
  occurred_at: string;
}

export type ConnectionState = "connected" | "connecting" | "disconnected";
