import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "zod";
import { devicePayloadSchema } from "../../../packages/shared/src/device.ts";

const db = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

async function allow(key: string, limit: number): Promise<boolean> {
  const { data, error } = await db.rpc("consume_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_seconds: 60,
  });
  return !error && data === true;
}

Deno.serve(async (req) => {
  if (req.method !== "GET" && req.method !== "POST") {
    return json({ error: "METHOD_NOT_ALLOWED" }, 405);
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!(await allow(`device-ip:${ip}`, 120))) {
    return json({ error: "RATE_LIMITED" }, 429);
  }

  const id = z.string().uuid().safeParse(req.headers.get("x-device-id"));
  const key = req.headers.get("x-device-key");
  if (!id.success || !key) {
    return json({ error: "UNAUTHORIZED" }, 401);
  }

  const { data: device } = await db
    .from("devices")
    .select("api_key_hash, pending_command, pending_command_at")
    .eq("id", id.data)
    .maybeSingle();

  if (!device || !safeEqual(await sha256Hex(key), device.api_key_hash)) {
    return json({ error: "UNAUTHORIZED" }, 401);
  }

  if (!(await allow(`device:${id.data}`, 60))) {
    return json({ error: "RATE_LIMITED" }, 429);
  }

  if (req.method === "GET") {
    const { error } = await db
      .from("devices")
      .update({ last_seen_at: new Date().toISOString() })
      .eq("id", id.data);
    if (error) return json({ error: "INTERNAL" }, 500);
    const fresh =
      device.pending_command_at &&
      Date.now() - Date.parse(device.pending_command_at) < 60_000;
    return json({ command: fresh ? device.pending_command : null });
  }

  const parsed = devicePayloadSchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!parsed.success) {
    return json({ error: "VALIDATION" }, 422);
  }

  const p = parsed.data;
  const { error } = await db.rpc("ingest_device_state", {
    p_device_id: id.data,
    p_locked: p.status_kunci === 1,
    p_alarm: p.status_getar === 1,
    p_protection: p.protection_enabled === 1,
    p_percent: p.baterai,
    p_voltage: p.voltage,
    p_alarm_reason: p.alarm_reason ?? null,
    p_ack: p.ack_command ?? null,
  });

  return error ? json({ error: "INTERNAL" }, 500) : json({ ok: true });
});
