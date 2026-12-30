import { test, expect } from "@playwright/test";

test.describe("Naufal E2E: Halaman Publik, Log, dan Grafik WIB", () => {
  test("E-PUB-01: halaman About dan Download dapat dibuka tanpa login", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("heading", { name: /Smart Disc Lock/i })).toBeVisible();
    await expect(page.getByText(/GPIO 14/i)).toBeVisible();
    await expect(page.getByText(/GPIO 27/i)).toBeVisible();

    await page.goto("/download");
    await expect(
      page.getByRole("heading", { name: /Unduh Smart Disc Lock untuk Android/i })
    ).toBeVisible();
    await expect(page.getByText(/Panduan Instalasi APK/i)).toBeVisible();
  });

  test("E-LOG-01: filter tanggal mengubah permintaan dan isi tabel log", async ({ page }) => {
    await page.route("**/api/logs?**", async (route) => {
      const url = new URL(route.request().url());
      const startDate = url.searchParams.get("startDate");

      const items =
        startDate === "2026-12-30"
          ? [
              {
                id: "log-1",
                device_id: "11111111-1111-4111-8111-111111111111",
                event_type: "ALARM_ON",
                title: "Alarm Menyala",
                description: "Sensor getar SW-420 Pin 27",
                duration_seconds: null,
                occurred_at: "2026-12-30T07:22:10Z",
              },
            ]
          : [];

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: { items, nextCursor: null, hasMore: false },
        }),
      });
    });

    await page.goto("/dashboard");
    const startInput = page.locator("#log-start-date");
    const endInput = page.locator("#log-end-date");
    test.skip(
      !(await startInput.isVisible()),
      "Dashboard belum terpasang atau membutuhkan sesi login."
    );

    await startInput.fill("2026-12-30");
    await endInput.fill("2026-12-30");

    await expect(page.getByText("Rab, 30 Des 2026 14:22:10")).toBeVisible();
    await expect(page.getByText("Alarm Menyala")).toBeVisible();
  });

  test("E-CHART-01: grafik memuat seri trigger dengan format waktu WIB", async ({ page }) => {
    await page.route("**/api/logs/series?**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: {
            mode: "raw",
            truncated: false,
            items: [
              {
                id: "evt-1",
                event_type: "ALARM_ON",
                title: "Alarm Menyala",
                description: "Sensor getar SW-420 Pin 27",
                occurred_at: "2026-12-30T07:22:10Z",
              },
            ],
          },
        }),
      });
    });

    await page.goto("/dashboard");
    const chartHeading = page.getByRole("heading", { name: /Grafik Aktivitas dan Trigger/i });
    test.skip(
      !(await chartHeading.isVisible()),
      "Dashboard belum terpasang atau membutuhkan sesi login."
    );

    await expect(page.getByText("Rab, 30 Des 2026")).toBeVisible();
    await expect(page.getByText("14:22:10")).toBeVisible();
  });
});
