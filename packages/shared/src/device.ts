import { z } from "zod";

const bit = z.union([z.literal(0), z.literal(1)]);

export const commandSchema = z.enum([
  "MATIKAN_ALARM",
  "SET_PROTECTION_ON",
  "SET_PROTECTION_OFF",
]);

export type DeviceCommand = z.infer<typeof commandSchema>;

export const alarmReasonSchema = z.enum([
  "TIMEOUT",
  "UNLOCKED",
  "COMMAND",
  "PROTECTION_OFF",
]);

export type AlarmReason = z.infer<typeof alarmReasonSchema>;

export const devicePayloadSchema = z
  .object({
    status_kunci: bit,
    status_getar: bit,
    protection_enabled: bit,
    baterai: z.number().int().min(0).max(100),
    voltage: z.number().min(0).max(5),
    alarm_reason: alarmReasonSchema.optional(),
    ack_command: commandSchema.optional(),
  })
  .strict();

export type DevicePayload = z.infer<typeof devicePayloadSchema>;

export const registerDeviceSchema = z
  .object({
    deviceName: z.string().trim().min(1).max(50),
  })
  .strict();

export const sendCommandSchema = z
  .object({
    command: commandSchema,
  })
  .strict();
