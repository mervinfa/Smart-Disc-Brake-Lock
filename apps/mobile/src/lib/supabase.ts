import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { DeviceCommand, EventType } from "@smart-disc-lock/shared";
import { getMobileEnv } from "./env";
import { secureStorageAdapter } from "./secure-storage";

// Kolom eksplisit wajib sesuai hak SELECT RLS di 0002_rls.sql (api_key_hash tidak boleh dipilih).
export const DEVICE_SELECT_COLUMNS =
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

export interface TriggerSeriesRow {
  bucket: string;
  event_type: "LOCKED" | "UNLOCKED" | "ALARM_ON";
  total: number;
}

export interface RegisterDeviceResult {
  new_device_id: string;
  device_key: string;
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!cachedClient) {
    const { supabaseUrl, supabaseAnonKey } = getMobileEnv();
    cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: secureStorageAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }
  return cachedClient;
}
