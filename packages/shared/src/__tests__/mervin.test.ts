import { describe, expect, it } from "vitest";
import { batteryLevel, devicePayloadSchema, estimateDays, percentFromVoltage } from "../index";

describe("devicePayloadSchema (U-DEV-01)", () => {
  it("menerima payload valid", () => {
    const res = devicePayloadSchema.safeParse({
      status_kunci: 1,
      status_getar: 0,
      protection_enabled: 1,
      baterai: 80,
      voltage: 4.0,
    });
    expect(res.success).toBe(true);
  });

  it("menolak payload dengan field tambahan", () => {
    const res = devicePayloadSchema.safeParse({
      status_kunci: 1,
      status_getar: 0,
      protection_enabled: 1,
      baterai: 80,
      voltage: 4.0,
      extra_field: "tidak boleh",
    });
    expect(res.success).toBe(false);
  });
});

describe("battery helpers (U-BAT-01)", () => {
  it("menghitung persentase 3.2 V = 0, 4.2 V = 100, dan menjepit di luar rentang", () => {
    expect(percentFromVoltage(3.2)).toBe(0);
    expect(percentFromVoltage(4.2)).toBe(100);
    expect(percentFromVoltage(2.8)).toBe(0);
    expect(percentFromVoltage(4.6)).toBe(100);
    expect(percentFromVoltage(3.7)).toBe(50);
  });

  it("menentukan level baterai dan estimasi hari", () => {
    expect(batteryLevel(51)).toBe("OPTIMAL");
    expect(batteryLevel(50)).toBe("CUKUP");
    expect(batteryLevel(21)).toBe("CUKUP");
    expect(batteryLevel(20)).toBe("BATERAI LEMAH");
    expect(estimateDays(100)).toBe(30);
    expect(estimateDays(50)).toBe(15);
  });
});
