import { describe, expect, it } from "vitest";
import {
  eventTypeToLane,
  laneToLabel,
  mapBucketsToChartData,
  mapRawItemsToChartData,
  mapRawItemsToScatterSeries,
  splitWibDateTime,
  transformTriggerSeries,
} from "../utils";

describe("web charts WIB formatting dan agregasi", () => {
  it("memecah waktu WIB menjadi baris tanggal dan baris jam sesuai TDD", () => {
    const parts = splitWibDateTime("2026-12-30T07:22:10Z");
    expect(parts.fullWib).toBe("Rab, 30 Des 2026 14:22:10");
    expect(parts.dateLine).toBe("Rab, 30 Des 2026");
    expect(parts.timeLine).toBe("14:22:10");
  });

  it("memisahkan kejadian 23:59 WIB dan 00:01 WIB ke hari berbeda", () => {
    const points = mapRawItemsToChartData([
      {
        id: "1",
        event_type: "LOCKED",
        title: "Silinder Dekkson Terkunci",
        description: null,
        occurred_at: "2026-12-30T16:59:00Z",
      },
      {
        id: "2",
        event_type: "ALARM_ON",
        title: "Alarm Menyala",
        description: null,
        occurred_at: "2026-12-30T17:01:00Z",
      },
    ]);

    expect(points[0]?.dateLine).toBe("Rab, 30 Des 2026");
    expect(points[0]?.timeLine).toBe("23:59:00");
    expect(points[1]?.dateLine).toBe("Kam, 31 Des 2026");
    expect(points[1]?.timeLine).toBe("00:01:00");
  });

  it("memetakan baris mentah ke seri titik per kejadian untuk mode raw (1 sampai 2 hari)", () => {
    expect(eventTypeToLane("LOCKED")).toBe(1);
    expect(eventTypeToLane("UNLOCKED")).toBe(2);
    expect(eventTypeToLane("ALARM_ON")).toBe(3);
    expect(laneToLabel(1)).toBe("LOCKED");
    expect(laneToLabel(2)).toBe("UNLOCKED");
    expect(laneToLabel(3)).toBe("ALARM_ON");

    const scatter = mapRawItemsToScatterSeries([
      {
        id: "e1",
        event_type: "LOCKED",
        title: "Silinder Dekkson Terkunci",
        description: "Limit switch Pin 14",
        occurred_at: "2026-12-30T07:00:00Z",
      },
      {
        id: "e2",
        event_type: "UNLOCKED",
        title: "Silinder Dekkson Dibuka",
        description: "Limit switch Pin 14",
        occurred_at: "2026-12-30T07:10:00Z",
      },
      {
        id: "e3",
        event_type: "ALARM_ON",
        title: "Alarm Menyala",
        description: "Sensor getar SW-420 Pin 27",
        occurred_at: "2026-12-30T07:22:10Z",
      },
    ]);

    expect(scatter.locked).toHaveLength(1);
    expect(scatter.unlocked).toHaveLength(1);
    expect(scatter.alarmOn).toHaveLength(1);
    expect(scatter.alarmOn[0]).toMatchObject({
      y: 3,
      fullWib: "Rab, 30 Des 2026 14:22:10",
      title: "Alarm Menyala",
    });
  });

  it("menggabungkan bucket hour/day untuk seri LOCKED, UNLOCKED, dan ALARM_ON", () => {
    const aggregated = mapBucketsToChartData([
      { bucket: "2026-12-30T07:00:00Z", event_type: "LOCKED", total: 3 },
      { bucket: "2026-12-30T07:00:00Z", event_type: "ALARM_ON", total: 2 },
      { bucket: "2026-12-30T08:00:00Z", event_type: "UNLOCKED", total: 1 },
    ]);

    expect(aggregated).toHaveLength(2);
    expect(aggregated[0]).toMatchObject({
      fullWib: "Rab, 30 Des 2026 14:00:00",
      locked: 3,
      unlocked: 0,
      alarmOn: 2,
    });
    expect(aggregated[1]).toMatchObject({
      fullWib: "Rab, 30 Des 2026 15:00:00",
      locked: 0,
      unlocked: 1,
      alarmOn: 0,
    });

    const viaTransform = transformTriggerSeries({
      mode: "hour",
      truncated: false,
      buckets: [{ bucket: "2026-12-30T07:00:00Z", event_type: "LOCKED", total: 4 }],
    });
    expect(viaTransform[0]?.locked).toBe(4);
  });
});
