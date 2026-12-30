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
