import { describe, expect, it } from "vitest";
import { formatWib, logFilterSchema, wibRange } from "@smart-disc-lock/shared";
import {
  executeLogsSearch,
  executeTriggerSeries,
  parseLogsQuery,
  parseSeriesQuery,
  RAW_SERIES_LIMIT,
  resolveSeriesMode,
  type ActivityLogRecord,
  type LogsSupabaseClient,
} from "../../../app/api/logs/_helpers";
import { buildLogsQueryString, formatDuration } from "../utils";

const DEVICE_ID = "11111111-1111-4111-8111-111111111111";

describe("U-TIME-01 & U-TIME-02: helper waktu WIB", () => {
  it("U-TIME-01: memformat 2026-12-30T07:22:10Z menjadi Rab, 30 Des 2026 14:22:10", () => {
    expect(formatWib("2026-12-30T07:22:10Z")).toBe("Rab, 30 Des 2026 14:22:10");
  });

  it("U-TIME-02: wibRange mencakup 00:00:00 WIB sampai sebelum 00:00:00 WIB hari berikutnya", () => {
    const range = wibRange("2026-12-30", "2026-12-30");
    expect(range.from).toBe("2026-12-29T17:00:00.000Z");
    expect(range.to).toBe("2026-12-30T17:00:00.000Z");

    const beforeMidnightWib = Date.parse("2026-12-30T23:59:00+07:00");
    const afterMidnightWib = Date.parse("2026-12-31T00:01:00+07:00");
    expect(beforeMidnightWib).toBeGreaterThanOrEqual(Date.parse(range.from));
    expect(beforeMidnightWib).toBeLessThan(Date.parse(range.to));
    expect(afterMidnightWib).toBeGreaterThanOrEqual(Date.parse(range.to));
  });
});

describe("U-LOG-01: validasi logFilterSchema dan query API logs", () => {
  it("menolak rentang tanggal terbalik", () => {
    const result = logFilterSchema.safeParse({
      deviceId: DEVICE_ID,
      startDate: "2026-12-30",
      endDate: "2026-12-29",
    });
    expect(result.success).toBe(false);
  });

  it("menolak rentang lebih dari 92 hari inklusif", () => {
    const tooLong = logFilterSchema.safeParse({
      deviceId: DEVICE_ID,
      startDate: "2026-01-01",
      endDate: "2026-04-03",
    });
    expect(tooLong.success).toBe(false);

    const exact92Days = logFilterSchema.safeParse({
      deviceId: DEVICE_ID,
      startDate: "2026-01-01",
      endDate: "2026-04-02",
    });
    expect(exact92Days.success).toBe(true);
  });

  it("menolak beforeAt tanpa beforeId dan menerima pasangan valid", () => {
    const invalidParams = new URLSearchParams({
      deviceId: DEVICE_ID,
      startDate: "2026-12-25",
      endDate: "2026-12-30",
      beforeAt: "2026-12-30T07:00:00Z",
    });
    expect(parseLogsQuery(invalidParams).ok).toBe(false);

    const validParams = new URLSearchParams({
      deviceId: DEVICE_ID,
      startDate: "2026-12-25",
      endDate: "2026-12-30",
      types: "ALARM_ON,LOCKED",
      q: "SW-420",
      beforeAt: "2026-12-30T07:00:00Z",
      beforeId: "22222222-2222-4222-8222-222222222222",
      limit: "25",
    });
    const parsed = parseLogsQuery(validParams);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.types).toEqual(["ALARM_ON", "LOCKED"]);
      expect(parsed.data.q).toBe("SW-420");
      expect(parsed.data.limit).toBe(25);
    }
  });

  it("membangun query string dan memformat durasi dengan benar", () => {
    const qs = buildLogsQueryString({
      deviceId: DEVICE_ID,
      startDate: "2026-12-25",
      endDate: "2026-12-30",
      types: ["ALARM_ON", "LOCKED"],
      q: "Dekkson",
      limit: 50,
    });
    expect(qs).toContain("types=ALARM_ON%2CLOCKED");
    expect(qs).toContain("q=Dekkson");
    expect(formatDuration(null)).toBe("-");
    expect(formatDuration(15)).toBe("15 detik");
    expect(formatDuration(75)).toBe("1 m 15 d");
  });
});

describe("I-LOG-01 & I-SER-01: kontrak eksekusi pencarian log dan seri grafik", () => {
  it("melakukan paginasi cursor tanpa duplikat dan meneruskan filter ke search_logs", async () => {
    const calls: Array<{ fn: string; args: Record<string, unknown> }> = [];
    const rows: ActivityLogRecord[] = [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
        device_id: DEVICE_ID,
        event_type: "ALARM_ON",
        title: "Alarm Menyala",
        description: "Sensor getar SW-420 Pin 27",
        duration_seconds: null,
        occurred_at: "2026-12-30T07:22:10Z",
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
        device_id: DEVICE_ID,
        event_type: "LOCKED",
        title: "Silinder Dekkson Terkunci",
        description: "Limit switch Pin 14",
        duration_seconds: null,
        occurred_at: "2026-12-30T06:10:00Z",
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
        device_id: DEVICE_ID,
        event_type: "UNLOCKED",
        title: "Silinder Dekkson Dibuka",
        description: "Limit switch Pin 14",
        duration_seconds: null,
        occurred_at: "2026-12-30T05:00:00Z",
      },
    ];

    const mockClient: LogsSupabaseClient = {
      async rpc(fn, args) {
        calls.push({ fn, args });
        return { data: rows, error: null };
      },
      from() {
        throw new Error("Tidak dipanggil untuk search_logs");
      },
    };

    const result = await executeLogsSearch(mockClient, {
      deviceId: DEVICE_ID,
      startDate: "2026-12-30",
      endDate: "2026-12-30",
      types: ["ALARM_ON", "LOCKED"],
      q: "Pin",
      limit: 2,
    });

    expect(calls[0]?.fn).toBe("search_logs");
    expect(calls[0]?.args.p_limit).toBe(3);
    expect(result.items).toHaveLength(2);
    expect(result.hasMore).toBe(true);
    expect(result.nextCursor).toEqual({
      beforeAt: "2026-12-30T06:10:00Z",
      beforeId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
    });
  });

  it("memilih mode raw, hour, day serta menandai pemotongan pada 1000 baris", async () => {
    expect(resolveSeriesMode("2026-12-30", "2026-12-30")).toBe("raw");
    expect(resolveSeriesMode("2026-12-29", "2026-12-30")).toBe("raw");
    expect(resolveSeriesMode("2026-12-28", "2026-12-30")).toBe("hour");
    expect(resolveSeriesMode("2026-12-17", "2026-12-30")).toBe("hour");
    expect(resolveSeriesMode("2026-12-16", "2026-12-30")).toBe("day");

    const parsed = parseSeriesQuery(
      new URLSearchParams({
        deviceId: DEVICE_ID,
        startDate: "2026-12-29",
        endDate: "2026-12-30",
      })
    );
    expect(parsed.ok).toBe(true);

    const rawRows = Array.from({ length: RAW_SERIES_LIMIT }, (_, index) => ({
      id: `id-${index}`,
      event_type: "ALARM_ON" as const,
      title: "Alarm Menyala",
      description: "SW-420",
      occurred_at: "2026-12-30T07:22:10Z",
    }));

    const rawClient: LogsSupabaseClient = {
      async rpc() {
        throw new Error("Mode raw tidak memanggil rpc");
      },
      from() {
        return {
          select: () => ({
            eq: () => ({
              in: () => ({
                gte: () => ({
                  lt: () => ({
                    order: () => ({
                      limit: async () => ({ data: rawRows, error: null }),
                    }),
                  }),
                }),
              }),
            }),
          }),
        };
      },
    };

    const rawSeries = await executeTriggerSeries(rawClient, {
      deviceId: DEVICE_ID,
      startDate: "2026-12-29",
      endDate: "2026-12-30",
    });

    expect(rawSeries.mode).toBe("raw");
    expect(rawSeries.truncated).toBe(true);
    expect(rawSeries.items).toHaveLength(RAW_SERIES_LIMIT);
  });
});
