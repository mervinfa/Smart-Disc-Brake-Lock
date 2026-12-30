# Smart Disc Lock: Technical Design Document (TDD)

Versi: 0.1.0
Stack: Next.js 15 (App Router), TypeScript strict, Tailwind CSS v4, TanStack Query v5, Recharts, Zod, React Hook Form, Expo, Expo Router, NativeWind, Supabase, ESP32 (C++), npm workspaces, Vitest, Playwright.

Dokumen ini adalah sumber kebenaran untuk skema, RLS, kontrak API, protokol perangkat, dan struktur kode. Kebutuhan produk ada di `PRD.md`.

## 0. Keputusan Desain

| No | Keputusan | Alasan |
|----|-----------|--------|
| 1 | ESP32 bicara HTTPS ke satu Edge Function `device` | Tanpa broker, kunci perangkat tidak memberi akses database |
| 2 | Log dibuat oleh server dari perubahan state | Jam konsisten dan pengiriman ulang tidak menggandakan log |
| 3 | Perintah ditulis lewat RPC `send_device_command` ke `devices.pending_command` | Rate limit dan prioritas perintah berlaku untuk web dan mobile |
| 4 | `pending_command_at` ditambahkan ke `devices` | Perintah lebih dari 60 detik diabaikan agar tidak dieksekusi terlambat |
| 5 | Klien hanya punya hak `SELECT` pada log dan telemetri | Riwayat keamanan tidak boleh dipalsukan pemilik akun. Kebijakan RLS tetap ditulis lengkap |
| 6 | Web memakai cookie `httpOnly`. Browser mendapat access token pendek hanya untuk Realtime | Refresh token tidak terbaca JavaScript |
| 7 | Mobile memakai NativeWind 4.2.x dengan Tailwind 3.4, web memakai Tailwind 4 | NativeWind 5 (Tailwind 4) masih release candidate saat dokumen ditulis |
| 8 | Waktu disimpan UTC, ditampilkan WIB (UTC+7, tanpa DST) | Satu sumber waktu |

## 1. Arsitektur

### 1.1 Diagram

```
ESP32 --HTTPS POST/GET (x-device-id, x-device-key)--> Edge Function "device"
                                                          | service role (server)
                                                          v
Web (Vercel) --Route Handler (cookie httpOnly)----> PostgreSQL + RLS
Web browser  <-----------Realtime postgres_changes-------- |
Mobile (Expo) <---------supabase-js (JWT pengguna)-------> |
```

### 1.2 Pohon Direktori

Penanda: `[M]` Mervin, `[N]` Naufal, `[S]` Shared.

```
smart-disc-lock/
|-- AGENTS.md, PRD.md, TDD.md, CHANGELOG.md          [S]
|-- package.json, package-lock.json                  [S]
|-- tsconfig.base.json, eslint.config.mjs            [S]
|-- .env.example, .gitignore                         [S]
|-- apps/
|   |-- web/
|   |   |-- src/app/
|   |   |   |-- layout.tsx, globals.css              [S]
|   |   |   |-- (auth)/login, (auth)/register        [M]
|   |   |   |-- (dashboard)/dashboard                [M]
|   |   |   |-- about/, download/                    [N]
|   |   |   `-- api/
|   |   |       |-- auth/, devices/, realtime-token/ [M]
|   |   |       `-- logs/                            [N]
|   |   |-- src/features/
|   |   |   |-- auth/, lock/, alarm/, battery/, simulation/  [M]
|   |   |   `-- logs/, charts/                       [N]
|   |   |-- src/lib/  (supabase, env, rate-limit)    [M]
|   |   |-- src/middleware.ts                        [M]
|   |   `-- tests/e2e/{dashboard [M], logs [N]}
|   `-- mobile/                                      [N]
|       |-- app/(auth)/, app/(tabs)/{index,log,grafik}.tsx
|       |-- src/{features,lib}/
|       |-- tailwind.config.js, global.css
|       `-- app.json, eas.json
|-- packages/shared/src/                             [S]
|   |-- device.ts     (skema payload perangkat)
|   |-- logs.ts       (skema filter log)
|   |-- time.ts       (helper WIB)
|   |-- battery.ts    (persentase dan estimasi)
|   `-- tokens.ts     (warna dan font)
|-- supabase/
|   |-- migrations/                                  [S]
|   |-- functions/device/                            [M]
|   `-- config.toml                                  [M]
`-- firmware/smart_disc_lock/                        [M]
    |-- src/main.cpp
    |-- include/secrets.example.h
    `-- platformio.ini
```

### 1.3 Kontrak Lintas Developer (stub dibuat `[M]` di awal)

| Ekspor | Pemilik | Pemakai |
|--------|---------|---------|
| `<LogSection deviceId />` dari `features/logs` | N | Halaman dashboard (M) |
| `<TriggerChart deviceId />` dari `features/charts` | N | Halaman dashboard (M) |
| `createServerSupabase()`, `requireUser()` | M | `api/logs` (N) |

### 1.4 Variabel Lingkungan

| Variabel | Lokasi | Rahasia |
|----------|--------|---------|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Web | Tidak |
| `SUPABASE_SERVICE_ROLE_KEY` | Server Vercel, hanya untuk rate limit login dan daftar | Ya |
| `NEXT_PUBLIC_APK_URL` | Web | Tidak |
| `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Mobile | Tidak |
| `WIFI_SSID`, `WIFI_PASSWORD`, `DEVICE_ID`, `DEVICE_API_KEY`, `FUNCTION_URL` | `secrets.h`, masuk `.gitignore` | Ya |

Edge Function menerima `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` dari platform Supabase.

## 2. Skema Database

### 2.1 `supabase/migrations/0001_schema.sql`

```sql
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 80),
  email text not null,
  created_at timestamptz not null default now()
);

create table public.devices (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  device_name text not null check (char_length(device_name) between 1 and 50),
  api_key_hash text not null,
  is_locked boolean not null default false,
  is_alarm_active boolean not null default false,
  is_protection_enabled boolean not null default true,
  battery_percent smallint check (battery_percent between 0 and 100),
  battery_voltage numeric(4,2) check (battery_voltage between 0 and 5),
  pending_command text check (pending_command in ('MATIKAN_ALARM','SET_PROTECTION_ON','SET_PROTECTION_OFF')),
  pending_command_at timestamptz,
  last_seen_at timestamptz,
  updated_at timestamptz not null default now()
);
create index devices_owner_idx on public.devices (owner_id);

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  device_id uuid not null references public.devices(id) on delete cascade,
  event_type text not null check (event_type in ('ALARM_ON','ALARM_OFF','LOCKED','UNLOCKED','SYSTEM_ON','SYSTEM_OFF')),
  title text not null,
  description text,
  duration_seconds integer check (duration_seconds >= 0),
  occurred_at timestamptz not null default now()
);
create index activity_logs_device_time_idx on public.activity_logs (device_id, occurred_at desc);
create index activity_logs_device_type_idx on public.activity_logs (device_id, event_type);

create table public.telemetry_snapshots (
  id bigint generated always as identity primary key,
  device_id uuid not null references public.devices(id) on delete cascade,
  battery_percent smallint not null check (battery_percent between 0 and 100),
  battery_voltage numeric(4,2) not null,
  recorded_at timestamptz not null default now()
);
create index telemetry_device_time_idx on public.telemetry_snapshots (device_id, recorded_at desc);

create table public.rate_limit_buckets (
  key text primary key,
  count integer not null,
  expires_at timestamptz not null
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(nullif(left(new.raw_user_meta_data->>'full_name', 80), ''), 'Pengguna'), new.email);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

alter publication supabase_realtime add table public.devices, public.activity_logs;
```

### 2.2 `0002_rls.sql`

```sql
alter table public.profiles enable row level security;
alter table public.devices enable row level security;
alter table public.activity_logs enable row level security;
alter table public.telemetry_snapshots enable row level security;
alter table public.rate_limit_buckets enable row level security;

create policy profiles_select on public.profiles for select to authenticated using (id = auth.uid());
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy devices_select on public.devices for select to authenticated using (owner_id = auth.uid());
create policy devices_insert on public.devices for insert to authenticated with check (owner_id = auth.uid());
create policy devices_update on public.devices for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy logs_select on public.activity_logs for select to authenticated
  using (exists (select 1 from public.devices d where d.id = device_id and d.owner_id = auth.uid()));
create policy logs_insert on public.activity_logs for insert to authenticated
  with check (exists (select 1 from public.devices d where d.id = device_id and d.owner_id = auth.uid()));
create policy logs_update on public.activity_logs for update to authenticated
  using (exists (select 1 from public.devices d where d.id = device_id and d.owner_id = auth.uid()))
  with check (exists (select 1 from public.devices d where d.id = device_id and d.owner_id = auth.uid()));

create policy telemetry_select on public.telemetry_snapshots for select to authenticated
  using (exists (select 1 from public.devices d where d.id = device_id and d.owner_id = auth.uid()));
create policy telemetry_insert on public.telemetry_snapshots for insert to authenticated
  with check (exists (select 1 from public.devices d where d.id = device_id and d.owner_id = auth.uid()));
create policy telemetry_update on public.telemetry_snapshots for update to authenticated
  using (exists (select 1 from public.devices d where d.id = device_id and d.owner_id = auth.uid()))
  with check (exists (select 1 from public.devices d where d.id = device_id and d.owner_id = auth.uid()));

revoke all on public.profiles, public.devices, public.activity_logs,
  public.telemetry_snapshots, public.rate_limit_buckets from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant select (id, owner_id, device_name, is_locked, is_alarm_active, is_protection_enabled,
  battery_percent, battery_voltage, pending_command, pending_command_at, last_seen_at, updated_at)
  on public.devices to authenticated;
grant update (device_name) on public.devices to authenticated;
grant select on public.activity_logs, public.telemetry_snapshots to authenticated;
```

`api_key_hash` tidak diberi hak `SELECT`. Semua query `devices` dari klien wajib menyebut kolom satu per satu, bukan `*`.

### 2.3 `0003_functions.sql`

```sql
create function public.consume_rate_limit(p_key text, p_limit int, p_window_seconds int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_count int;
begin
  insert into public.rate_limit_buckets as b (key, count, expires_at)
  values (p_key, 1, now() + make_interval(secs => p_window_seconds))
  on conflict (key) do update set
    count = case when b.expires_at <= now() then 1 else b.count + 1 end,
    expires_at = case when b.expires_at <= now() then excluded.expires_at else b.expires_at end
  returning b.count into v_count;
  return v_count <= p_limit;
end $$;

create function public.register_device(p_device_name text)
returns table (new_device_id uuid, device_key text)
language plpgsql security definer set search_path = '' as $$
declare v_key text; v_id uuid;
begin
  if auth.uid() is null then raise exception 'UNAUTHORIZED'; end if;
  if not public.consume_rate_limit('register_device:' || auth.uid(), 5, 3600) then
    raise exception 'RATE_LIMITED';
  end if;
  v_key := 'sdl_' || replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.devices (owner_id, device_name, api_key_hash)
  values (auth.uid(), p_device_name, encode(sha256(convert_to(v_key, 'UTF8')), 'hex'))
  returning id into v_id;
  return query select v_id, v_key;
end $$;

create function public.send_device_command(p_device_id uuid, p_command text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_dev public.devices;
begin
  if auth.uid() is null then raise exception 'UNAUTHORIZED'; end if;
  if not public.consume_rate_limit('command:' || auth.uid(), 20, 60) then
    raise exception 'RATE_LIMITED';
  end if;
  select * into v_dev from public.devices
  where id = p_device_id and owner_id = auth.uid() for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if p_command = 'MATIKAN_ALARM' and v_dev.pending_command = 'SET_PROTECTION_OFF'
     and v_dev.pending_command_at > now() - interval '60 seconds' then
    return;
  end if;
  update public.devices
  set pending_command = p_command, pending_command_at = now(), updated_at = now()
  where id = p_device_id;
end $$;

create function public.ingest_device_state(
  p_device_id uuid, p_locked boolean, p_alarm boolean, p_protection boolean,
  p_percent int, p_voltage numeric, p_alarm_reason text, p_ack text
) returns void language plpgsql security definer set search_path = '' as $$
declare v_old public.devices; v_duration int;
begin
  select * into v_old from public.devices where id = p_device_id for update;
  if not found then return; end if;

  if p_locked is distinct from v_old.is_locked then
    insert into public.activity_logs (device_id, event_type, title, description)
    values (p_device_id,
      case when p_locked then 'LOCKED' else 'UNLOCKED' end,
      case when p_locked then 'Silinder Dekkson Terkunci' else 'Silinder Dekkson Dibuka' end,
      'Limit switch Pin 14');
  end if;

  if p_protection is distinct from v_old.is_protection_enabled then
    insert into public.activity_logs (device_id, event_type, title, description)
    values (p_device_id,
      case when p_protection then 'SYSTEM_ON' else 'SYSTEM_OFF' end,
      case when p_protection then 'Proteksi Alarm Diaktifkan' else 'Proteksi Alarm Dinonaktifkan' end,
      'Dikonfirmasi perangkat');
  end if;

  if p_alarm and not v_old.is_alarm_active then
    insert into public.activity_logs (device_id, event_type, title, description)
    values (p_device_id, 'ALARM_ON', 'Alarm Menyala', 'Sensor getar SW-420 Pin 27');
  elsif not p_alarm and v_old.is_alarm_active then
    select round(extract(epoch from now() - occurred_at))::int into v_duration
    from public.activity_logs
    where device_id = p_device_id and event_type = 'ALARM_ON'
    order by occurred_at desc limit 1;
    insert into public.activity_logs (device_id, event_type, title, description, duration_seconds)
    values (p_device_id, 'ALARM_OFF', 'Alarm Berhenti',
      case p_alarm_reason
        when 'TIMEOUT' then 'Auto-off 15 detik'
        when 'UNLOCKED' then 'Anak kunci dibuka'
        when 'COMMAND' then 'Perintah dari pemilik'
        when 'PROTECTION_OFF' then 'Proteksi dimatikan'
        else 'Tidak diketahui' end,
      v_duration);
  end if;

  update public.devices set
    is_locked = p_locked, is_alarm_active = p_alarm, is_protection_enabled = p_protection,
    battery_percent = p_percent, battery_voltage = p_voltage,
    pending_command = case when pending_command = p_ack then null else pending_command end,
    pending_command_at = case when pending_command = p_ack then null else pending_command_at end,
    last_seen_at = now(), updated_at = now()
  where id = p_device_id;

  if not exists (select 1 from public.telemetry_snapshots
                 where device_id = p_device_id and recorded_at > now() - interval '5 minutes') then
    insert into public.telemetry_snapshots (device_id, battery_percent, battery_voltage)
    values (p_device_id, p_percent, p_voltage);
  end if;
end $$;

create function public.search_logs(
  p_device_id uuid, p_from timestamptz, p_to timestamptz,
  p_types text[] default null, p_query text default null,
  p_before_at timestamptz default null, p_before_id uuid default null,
  p_limit int default 50
) returns setof public.activity_logs
language sql stable security invoker set search_path = '' as $$
  select * from public.activity_logs l
  where l.device_id = p_device_id and l.occurred_at >= p_from and l.occurred_at < p_to
    and (p_types is null or l.event_type = any (p_types))
    and (p_query is null or position(lower(p_query) in lower(l.title || ' ' || coalesce(l.description, ''))) > 0)
    and (p_before_at is null or (l.occurred_at, l.id) < (p_before_at, p_before_id))
  order by l.occurred_at desc, l.id desc
  limit least(greatest(p_limit, 1), 100)
$$;

create function public.get_trigger_series(
  p_device_id uuid, p_from timestamptz, p_to timestamptz, p_bucket text
) returns table (bucket timestamptz, event_type text, total bigint)
language sql stable security invoker set search_path = '' as $$
  select date_trunc(p_bucket, l.occurred_at, 'Asia/Jakarta'), l.event_type, count(*)
  from public.activity_logs l
  where p_bucket in ('hour', 'day') and l.device_id = p_device_id
    and l.occurred_at >= p_from and l.occurred_at < p_to
    and l.event_type in ('LOCKED', 'UNLOCKED', 'ALARM_ON')
  group by 1, 2
  order by 1
$$;

revoke execute on function public.handle_new_user(),
  public.consume_rate_limit(text,int,int), public.register_device(text),
  public.send_device_command(uuid,text),
  public.ingest_device_state(uuid,boolean,boolean,boolean,int,numeric,text,text),
  public.search_logs(uuid,timestamptz,timestamptz,text[],text,timestamptz,uuid,int),
  public.get_trigger_series(uuid,timestamptz,timestamptz,text)
  from public, anon, authenticated;

grant execute on function public.register_device(text), public.send_device_command(uuid,text),
  public.search_logs(uuid,timestamptz,timestamptz,text[],text,timestamptz,uuid,int),
  public.get_trigger_series(uuid,timestamptz,timestamptz,text) to authenticated;
grant execute on function public.consume_rate_limit(text,int,int),
  public.ingest_device_state(uuid,boolean,boolean,boolean,int,numeric,text,text) to service_role;
```

Pembersihan berkala (`pg_cron`): hapus `rate_limit_buckets` yang kedaluwarsa tiap jam dan `telemetry_snapshots` yang berumur lebih dari 90 hari tiap hari.

## 3. Edge Function `device`

### 3.1 Konfigurasi

ESP32 tidak memiliki JWT, sehingga verifikasi JWT bawaan dimatikan dan diganti pemeriksaan Device API Key.

```toml
[functions.device]
verify_jwt = false
```

### 3.2 Skema Payload (`packages/shared/src/device.ts`)

```ts
import { z } from "zod";

const bit = z.union([z.literal(0), z.literal(1)]);
export const commandSchema = z.enum(["MATIKAN_ALARM", "SET_PROTECTION_ON", "SET_PROTECTION_OFF"]);

export const devicePayloadSchema = z
  .object({
    status_kunci: bit,
    status_getar: bit,
    protection_enabled: bit,
    baterai: z.number().int().min(0).max(100),
    voltage: z.number().min(0).max(5),
    alarm_reason: z.enum(["TIMEOUT", "UNLOCKED", "COMMAND", "PROTECTION_OFF"]).optional(),
    ack_command: commandSchema.optional(),
  })
  .strict();
```

`status_getar` bernilai 1 selama sirine aktif.

### 3.3 Alur

| Langkah | Aksi | Gagal |
|---------|------|-------|
| 1 | Rate limit per IP: 120 per menit | 429 |
| 2 | Validasi header `x-device-id` (UUID) dan `x-device-key` | 401 |
| 3 | Ambil `api_key_hash`, bandingkan SHA-256 dengan waktu konstan | 401 |
| 4 | Rate limit per perangkat: 60 per menit | 429 |
| 5 | `POST`: validasi Zod, panggil `ingest_device_state` | 422 |
| 6 | `GET`: perbarui `last_seen_at`, kembalikan perintah yang berumur di bawah 60 detik | 500 |

Perangkat tidak dikenal dan kunci salah memberi respons yang sama.

### 3.4 `supabase/functions/device/index.ts`

```ts
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "zod";
import { devicePayloadSchema } from "../../../packages/shared/src/device.ts";

const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

async function allow(key: string, limit: number): Promise<boolean> {
  const { data, error } = await db.rpc("consume_rate_limit", { p_key: key, p_limit: limit, p_window_seconds: 60 });
  return !error && data === true;
}

Deno.serve(async (req) => {
  if (req.method !== "GET" && req.method !== "POST") return json({ error: "METHOD_NOT_ALLOWED" }, 405);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!(await allow(`device-ip:${ip}`, 120))) return json({ error: "RATE_LIMITED" }, 429);

  const id = z.string().uuid().safeParse(req.headers.get("x-device-id"));
  const key = req.headers.get("x-device-key");
  if (!id.success || !key) return json({ error: "UNAUTHORIZED" }, 401);

  const { data: device } = await db
    .from("devices")
    .select("api_key_hash, pending_command, pending_command_at")
    .eq("id", id.data)
    .maybeSingle();
  if (!device || !safeEqual(await sha256Hex(key), device.api_key_hash)) return json({ error: "UNAUTHORIZED" }, 401);
  if (!(await allow(`device:${id.data}`, 60))) return json({ error: "RATE_LIMITED" }, 429);

  if (req.method === "GET") {
    const { error } = await db.from("devices").update({ last_seen_at: new Date().toISOString() }).eq("id", id.data);
    if (error) return json({ error: "INTERNAL" }, 500);
    const fresh = device.pending_command_at && Date.now() - Date.parse(device.pending_command_at) < 60_000;
    return json({ command: fresh ? device.pending_command : null });
  }

  const parsed = devicePayloadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "VALIDATION" }, 422);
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
```

Import `zod` dipetakan di `supabase/functions/device/deno.json` ke versi mayor yang sama dengan `package.json`.

## 4. Kontrak API dan Query

### 4.1 Konvensi

1. Respons sukses: `{ "data": ... }`. Galat: `{ "error": { "code": "...", "message": "..." } }`.
2. Kode: `UNAUTHORIZED` 401, `NOT_FOUND` 404, `VALIDATION` 422, `RATE_LIMITED` 429, `INTERNAL` 500.
3. Body, query, dan params divalidasi Zod. Body mutasi memakai `.strict()`.
4. Mutasi web memeriksa header `Origin`. Cookie `SameSite=Lax`, `Secure`, `HttpOnly`.
5. Pesan galat database tidak diteruskan ke klien.

### 4.2 Route Handler Web

| Method | Path | Body atau query | Pemilik |
|--------|------|-----------------|---------|
| POST | `/api/auth/register` | `fullName`, `email`, `password` (min 8) | M |
| POST | `/api/auth/login` | `email`, `password` | M |
| POST | `/api/auth/logout` | kosong | M |
| GET | `/api/realtime-token` | kosong, respons `accessToken`, `expiresAt`, `Cache-Control: no-store` | M |
| GET, POST | `/api/devices` | POST `deviceName`, respons memuat `deviceKey` satu kali | M |
| POST | `/api/devices/[id]/commands` | `command` | M |
| GET | `/api/logs` | `deviceId`, `startDate`, `endDate`, `types`, `q`, `beforeAt`, `beforeId`, `limit` | N |
| GET | `/api/logs/series` | `deviceId`, `startDate`, `endDate` | N |

Rate limit login dan daftar: 10 per 5 menit per IP, dan 5 per 5 menit per email yang di-hash.

Mobile memakai `supabase-js` langsung: Auth, `rpc("register_device")`, `rpc("send_device_command")`, `rpc("search_logs")`, `rpc("get_trigger_series")`. Login mobile mengandalkan rate limit bawaan Supabase Auth.

### 4.3 Sesi

1. Web: `@supabase/ssr` di server dengan `cookieOptions` `httpOnly: true`. `middleware.ts` menyegarkan sesi.
2. Realtime web: `createClient(url, anonKey, { accessToken })`, dengan `accessToken` memanggil `/api/realtime-token` dan menyimpan hasil di memori sampai mendekati kedaluwarsa.
3. Mobile: adapter `expo-secure-store` yang memecah nilai sesi menjadi potongan di bawah 2048 byte.

### 4.4 Realtime

| Channel | Event | Filter | Aksi klien |
|---------|-------|--------|------------|
| `device:{id}` | `UPDATE` pada `devices` | `id=eq.{id}` | Perbarui cache TanStack Query |
| `logs:{id}` | `INSERT` pada `activity_logs` | `device_id=eq.{id}` | Invalidasi query log dan grafik |

Saat tersambung ulang, klien mengambil ulang data. Badge koneksi: `sky` terhubung, `amber` menghubungkan, `rose` terputus. Perangkat dianggap offline bila `last_seen_at` lebih dari 90 detik, dievaluasi klien tiap 5 detik. Saat offline, status kunci diberi label "Data terakhir".

### 4.5 Filter Log Berdasarkan Tanggal

```ts
// packages/shared/src/logs.ts
import { z } from "zod";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const eventTypes = ["ALARM_ON", "ALARM_OFF", "LOCKED", "UNLOCKED", "SYSTEM_ON", "SYSTEM_OFF"] as const;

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
  .refine((v) => v.startDate <= v.endDate, { message: "Rentang tanggal terbalik", path: ["endDate"] })
  .refine((v) => Date.parse(v.endDate) - Date.parse(v.startDate) <= 91 * 86_400_000, {
    message: "Rentang maksimum 92 hari",
    path: ["endDate"],
  });
```

`types` pada URL ditulis dipisah koma. `beforeAt` dan `beforeId` dikirim berpasangan dari baris terakhir halaman sebelumnya.

### 4.6 Helper WIB

```ts
// packages/shared/src/time.ts
const WIB = 7 * 3_600_000;
const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const pad = (n: number) => String(n).padStart(2, "0");

export function formatWib(input: string | number | Date): string {
  const d = new Date(new Date(input).getTime() + WIB);
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

export function wibRange(startDate: string, endDate: string) {
  const from = new Date(`${startDate}T00:00:00+07:00`);
  const to = new Date(new Date(`${endDate}T00:00:00+07:00`).getTime() + 86_400_000);
  return { from: from.toISOString(), to: to.toISOString() };
}
```

Format ditulis manual agar hasil web dan Hermes identik.

### 4.7 Agregasi Grafik Trigger

| Rentang | Sumber | Bentuk |
|---------|--------|--------|
| 1 sampai 2 hari | Baris mentah `activity_logs`, maksimum 1000 | Titik per kejadian, tooltip waktu persis |
| 3 sampai 14 hari | `get_trigger_series` bucket `hour` | Batang per jam yang punya kejadian |
| 15 sampai 92 hari | `get_trigger_series` bucket `day` | Batang per hari |

Seri: `LOCKED` emerald, `UNLOCKED` sky, `ALARM_ON` rose, masing-masing dengan legenda teks. Label sumbu X memakai `formatWib` dalam dua baris (hari dan tanggal, lalu jam). Tooltip memakai string lengkap. Untuk bucket, tooltip menyebut jam awal bucket dan jumlah. Bila baris mentah mencapai 1000, tampilkan pemberitahuan data terpotong. Web memakai Recharts, mobile memakai `react-native-gifted-charts`.

## 5. Firmware ESP32

### 5.1 Pin

| Fungsi | GPIO | Catatan |
|--------|------|---------|
| Limit switch | 14 | `INPUT_PULLUP`, `LOW` terkunci, debounce 50 ms |
| SW-420 | 27 | Interrupt, 3 pulsa dalam 2 detik |
| Sirine | 26 | Lewat transistor, sementara |
| ADC baterai | 34 | ADC1, pembagi 100k dan 100k, sementara |

### 5.2 State Alarm

| Dari | Kondisi | Ke | `alarm_reason` |
|------|---------|----|----------------|
| Siaga | Terkunci, proteksi aktif, getaran memenuhi ambang | Berbunyi | |
| Berbunyi | 15000 ms berlalu (`millis()`) | Jeda 3 detik | `TIMEOUT` |
| Berbunyi | Kunci dibuka | Siaga | `UNLOCKED` |
| Berbunyi | `MATIKAN_ALARM` | Jeda 3 detik | `COMMAND` |
| Berbunyi | `SET_PROTECTION_OFF` | Siaga | `PROTECTION_OFF` |

Status proteksi disimpan di NVS agar bertahan setelah restart.

### 5.3 Jaringan

1. Sensor dan sirine berjalan di `loop()`. HTTP berjalan di task FreeRTOS terpisah dengan antrean, agar TLS tidak menunda auto-off.
2. `WiFiClientSecure` memakai `setCACert` dengan root CA. `setInsecure()` dilarang.
3. `POST` dikirim saat state berubah dan tiap 5 menit. Bila gagal, kirim ulang state terbaru dengan jeda 2, 4, 8, sampai 30 detik.
4. Perintah: eksekusi, lalu `POST` dengan `ack_command`. Server mengosongkan `pending_command` hanya bila nilainya masih sama.
5. Perintah yang sama tidak dieksekusi dua kali dengan efek berbeda karena semua perintah bersifat idempoten.

### 5.4 Interval Polling

| Keadaan | Interval `GET` |
|---------|----------------|
| Alarm berbunyi | 2 detik |
| Terkunci, siaga | 15 detik |
| Terbuka | 30 detik |

Dengan interval 15 sampai 30 detik, satu perangkat menghasilkan sekitar 90 ribu sampai 170 ribu pemanggilan per bulan. Cocokkan dengan kuota paket Supabase sebelum menambah perangkat.

## 6. Daya

Gunakan WiFi modem sleep sebagai dasar. Light sleep dengan wake dari GPIO 14 dan 27 diuji setelah P0 selesai.

Prototipe menulis estimasi `persentase x 30 hari`. Angka 30 hari belum terbukti: ESP32 yang menjaga WiFi aktif umumnya menghabiskan sel 18650 dalam hitungan hari. Ukur arus rata-rata dengan multimeter, lalu isi konstanta berikut.

```ts
// packages/shared/src/battery.ts
export const FULL_BATTERY_DAYS = 30;

export const percentFromVoltage = (v: number) => Math.round(Math.min(1, Math.max(0, v - 3.2)) * 100);
export const estimateDays = (percent: number) => Math.round((percent / 100) * FULL_BATTERY_DAYS);
```

`FULL_BATTERY_DAYS = kapasitas_mAh / arus_rata_rata_mA / 24`. Nilai 30 wajib diganti sebelum demo. Kurva linear 3.2 V sampai 4.2 V adalah pendekatan.

## 7. Token Desain

Palet bawaan Tailwind v4 memakai OKLCH dan sebagian warnanya berbeda dari hex referensi, sehingga hex ditimpa eksplisit.

```css
@import "tailwindcss";

@theme {
  --color-zinc-950: #09090b;
  --color-zinc-900: #18181b;
  --color-zinc-800: #27272a;
  --color-zinc-700: #3f3f46;
  --color-zinc-500: #71717a;
  --color-zinc-400: #a1a1aa;
  --color-zinc-100: #f4f4f5;
  --color-emerald-500: #10b981;
  --color-emerald-400: #34d399;
  --color-rose-600: #e11d48;
  --color-rose-500: #f43f5e;
  --color-rose-400: #fb7185;
  --color-amber-500: #f59e0b;
  --color-amber-400: #fbbf24;
  --color-sky-500: #0ea5e9;
  --color-sky-400: #38bdf8;
  --color-indigo-600: #4f46e5;
  --color-indigo-400: #818cf8;
  --font-sans: var(--font-inter), sans-serif;
  --font-mono: var(--font-jetbrains), monospace;
}
```

Font web dimuat lewat `next/font/google`, mobile lewat `@expo-google-fonts/inter` dan `@expo-google-fonts/jetbrains-mono`. `apps/mobile/tailwind.config.js` mengambil warna dari `packages/shared/src/tokens.ts`.

## 8. Pengujian

### 8.1 Unit (Vitest)

| ID | Pemilik | Uji |
|----|---------|-----|
| U-DEV-01 | M | Payload dengan field tambahan ditolak |
| U-BAT-01 | M | 3.2 V = 0, 4.2 V = 100, nilai di luar rentang dijepit |
| U-TIME-01 | N | `formatWib("2026-12-30T07:22:10Z")` = `Rab, 30 Des 2026 14:22:10` |
| U-TIME-02 | N | `wibRange` mencakup 00:00:00 sampai sebelum 00:00 hari berikutnya |
| U-LOG-01 | N | Rentang terbalik dan lebih dari 92 hari ditolak |

### 8.2 Integration (Supabase lokal)

| ID | Pemilik | Uji |
|----|---------|-----|
| I-RLS-01 | M | Pengguna B tidak membaca perangkat, log, telemetri pengguna A |
| I-RLS-02 | M | `api_key_hash` tidak dapat dipilih klien |
| I-RLS-03 | M | Klien tidak dapat mengubah `is_locked` atau menyisipkan log |
| I-EF-01 | M | Kunci salah mendapat 401 |
| I-EF-02 | M | Payload identik dua kali menghasilkan satu log |
| I-CMD-01 | M | Ack tidak menghapus perintah yang lebih baru |
| I-CMD-02 | M | Perintah berumur lebih dari 60 detik tidak dikirim |
| I-RATE-01 | M | Perintah ke-21 dalam semenit ditolak |
| I-LOG-01 | N | Filter tanggal, tipe, kata kunci, dan paginasi tanpa duplikat |
| I-SER-01 | N | Kejadian 23:59 dan 00:01 WIB masuk hari berbeda |

### 8.3 E2E (Playwright)

| ID | Pemilik | Alur |
|----|---------|------|
| E-AUTH-01 | M | Daftar, login, cookie sesi `httpOnly` |
| E-DASH-01 | M | Simulasi getaran menampilkan banner, tombol matikan menutupnya |
| E-DASH-02 | M | POST perangkat tiruan memperbarui kartu tanpa muat ulang |
| E-LOG-01 | N | Filter tanggal mengubah isi tabel |
| E-CHART-01 | N | Tooltip memuat hari, tanggal, jam WIB |
| E-PUB-01 | N | About dan Download dapat dibuka tanpa login |

### 8.4 Uji Perangkat Keras dan Mobile (manual)

| ID | Pemilik | Uji |
|----|---------|-----|
| H-01 | M | Sirine berbunyi dengan WiFi dimatikan |
| H-02 | M | Sirine berhenti pada 15 detik saat server tidak merespons |
| H-03 | M | Arus rata-rata diukur pada tiga keadaan |
| MOB-01 | N | APK terpasang, sesi bertahan setelah aplikasi ditutup |
| MOB-02 | N | Log dan grafik sama dengan web pada filter yang sama |

## 9. Script Root

```json
{
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "lint": "npm run lint --workspaces --if-present",
    "typecheck": "npm run typecheck --workspaces --if-present",
    "test": "vitest run",
    "test:e2e": "npm run test:e2e --workspace apps/web",
    "build": "npm run build --workspaces --if-present"
  }
}
```

Di Vercel, Root Directory diatur ke `apps/web`. APK dibuat dengan `eas build --platform android --profile preview`, dengan `buildType` `apk` di `eas.json`.

## 10. Urutan Integrasi

| Tahap | Mervin | Naufal | Titik temu |
|-------|--------|--------|------------|
| 1 | Monorepo, migration, `packages/shared`, stub komponen | Kerangka Expo, About | Migration dan shared di-merge |
| 2 | Auth, Edge Function, POST tiruan | Auth mobile, query log | Data uji di `activity_logs` |
| 3 | Dashboard, Realtime, perintah | Filter log, grafik web dan mobile | Komponen N dipasang di dashboard |
| 4 | Firmware, uji perangkat, deploy | EAS Build, Download | Uji menyeluruh |

Bila terlambat, tunda P1 lebih dulu (FR-17, FR-22), lalu light sleep.

## 11. Aturan Pencatatan CHANGELOG

Untuk mencegah konflik antara Mervin dan Naufal pada `docs/CHANGELOG.md`:

1. Baca `docs/CHANGELOG.md` sebelum mulai mengerjakan perubahan apa pun.
2. Tambahkan blok entri baru tepat di bawah `## [Unreleased]` (terbaru di atas) setiap kali kode, skema, API, atau perilaku berubah.
3. Format heading WAJIB memuat tanggal, jam WIB, dan nama developer:
   `### YYYY-MM-DD HH:mm WIB - Mervin` atau `### YYYY-MM-DD HH:mm WIB - Naufal`.
4. Gunakan sub-bagian `#### Added`, `#### Changed`, `#### Fixed`, `#### Removed`, atau `#### Security` dengan awalan butir `[M]`, `[N]`, atau `[S]`.
5. DILARANG mengedit atau menghapus blok milik developer lain. Jika terjadi konflik merge, gabungkan kedua blok secara utuh dan urutkan dari waktu terbaru ke terlama.

Aturan lengkap berlaku mengikuti `docs/AGENTS.md` bagian 1.4.
