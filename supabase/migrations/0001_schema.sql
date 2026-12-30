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
