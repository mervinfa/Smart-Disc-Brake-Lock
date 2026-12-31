import { describe, expect, it } from "vitest";
import { registerSchema } from "../schemas";

describe("registerSchema password policy", () => {
  it("menerima password kuat (min 8 karakter, ada kapital dan simbol)", () => {
    const res = registerSchema.safeParse({
      fullName: "Mervin",
      email: "mervin@example.com",
      password: "Demo@Lock2026!",
    });
    expect(res.success).toBe(true);
  });

  it("menolak password kurang dari 8 karakter", () => {
    const res = registerSchema.safeParse({
      fullName: "Mervin",
      email: "mervin@example.com",
      password: "Ab@1",
    });
    expect(res.success).toBe(false);
  });

  it("menolak password tanpa huruf kapital", () => {
    const res = registerSchema.safeParse({
      fullName: "Mervin",
      email: "mervin@example.com",
      password: "kunci@password",
    });
    expect(res.success).toBe(false);
  });

  it("menolak password tanpa simbol", () => {
    const res = registerSchema.safeParse({
      fullName: "Mervin",
      email: "mervin@example.com",
      password: "KunciPassword123",
    });
    expect(res.success).toBe(false);
  });
});
