import { describe, expect, it } from "vitest";
import {
  formatDurationSeconds,
  isDeviceOnline,
  isPendingCommandFresh,
} from "../utils";

describe("mobile dashboard helpers", () => {
  it("mengevaluasi status online/offline berdasarkan ambang 90 detik", () => {
    const now = Date.parse("2026-12-30T07:22:10Z");
    expect(isDeviceOnline("2026-12-30T07:21:00Z", now)).toBe(true);
    expect(isDeviceOnline("2026-12-30T07:20:39Z", now)).toBe(false);
    expect(isDeviceOnline(null, now)).toBe(false);
  });

  it("mengevaluasi perintah pending masih segar di bawah 60 detik", () => {
    const now = Date.parse("2026-12-30T07:22:10Z");
    expect(
      isPendingCommandFresh(
        {
          pending_command: "MATIKAN_ALARM",
          pending_command_at: "2026-12-30T07:21:30Z",
        },
        "MATIKAN_ALARM",
        now
      )
    ).toBe(true);

    expect(
      isPendingCommandFresh(
        {
          pending_command: "MATIKAN_ALARM",
          pending_command_at: "2026-12-30T07:21:00Z",
        },
        "MATIKAN_ALARM",
        now
      )
    ).toBe(false);
  });

  it("memformat durasi alarm dengan benar", () => {
    expect(formatDurationSeconds(null)).toBe("-");
    expect(formatDurationSeconds(15)).toBe("15 detik");
    expect(formatDurationSeconds(125)).toBe("2 m 5 d");
  });
});
