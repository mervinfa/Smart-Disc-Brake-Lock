export const FULL_BATTERY_DAYS = 30;

export function percentFromVoltage(voltage: number): number {
  return Math.round(Math.min(1, Math.max(0, voltage - 3.2)) * 100);
}

export function estimateDays(percent: number): number {
  return Math.round((Math.min(100, Math.max(0, percent)) / 100) * FULL_BATTERY_DAYS);
}

export type BatteryLevel = "OPTIMAL" | "CUKUP" | "BATERAI LEMAH";

export function batteryLevel(percent: number): BatteryLevel {
  if (percent > 50) return "OPTIMAL";
  if (percent > 20) return "CUKUP";
  return "BATERAI LEMAH";
}
