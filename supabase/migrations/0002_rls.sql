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
