import { z } from "zod";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const eventTypes = [
  "ALARM_ON",
  "ALARM_OFF",
  "LOCKED",
  "UNLOCKED",
  "SYSTEM_ON",
  "SYSTEM_OFF",
] as const;

export type EventType = (typeof eventTypes)[number];

export const logFilterSchema = z
  .object({
    deviceId: z.string().uuid(),
    startDate: day,
    endDate: day,
    types: z.array(z.enum(eventTypes)).min(1).optional(),
    q: z.string().trim().min(1).max(100).optional(),
    beforeAt: z.string().datetime({ offset: true }).optional(),
    beforeId: z.string().uuid().optional(),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  })
  .strict()
  .refine((v) => v.startDate <= v.endDate, {
    message: "Rentang tanggal terbalik",
    path: ["endDate"],
  })
  .refine((v) => Date.parse(v.endDate) - Date.parse(v.startDate) <= 91 * 86_400_000, {
    message: "Rentang maksimum 92 hari",
    path: ["endDate"],
  });

export type LogFilter = z.infer<typeof logFilterSchema>;

export const logSeriesFilterSchema = z
  .object({
    deviceId: z.string().uuid(),
    startDate: day,
    endDate: day,
  })
  .strict()
  .refine((v) => v.startDate <= v.endDate, {
    message: "Rentang tanggal terbalik",
    path: ["endDate"],
  })
  .refine((v) => Date.parse(v.endDate) - Date.parse(v.startDate) <= 91 * 86_400_000, {
    message: "Rentang maksimum 92 hari",
    path: ["endDate"],
  });

export type LogSeriesFilter = z.infer<typeof logSeriesFilterSchema>;
