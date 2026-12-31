-- Akun seed demo untuk Smart Disc Lock (khusus pengujian lokal / demo).
-- JANGAN gunakan kredensial ini di lingkungan produksi publik.
--
-- Semua akun demo menggunakan password yang sama: Smart1234!
-- 1. demo@smartdisclock.id   (memiliki perangkat Motor Kampus Demo + riwayat log & telemetri)
-- 2. mervin@smartdisclock.id (akun developer Mervin)
-- 3. naufal@smartdisclock.id (akun developer Naufal)

do $$
declare
  v_password text := 'Smart1234!';
  v_accounts jsonb := '[
    {"id": "00000000-0000-4000-8000-000000000001", "email": "demo@smartdisclock.id", "full_name": "Akun Demo"},
    {"id": "00000000-0000-4000-8000-000000000002", "email": "mervin@smartdisclock.id", "full_name": "Mervin"},
    {"id": "00000000-0000-4000-8000-000000000003", "email": "naufal@smartdisclock.id", "full_name": "Naufal"}
  ]'::jsonb;
  v_acc jsonb;
  v_user_id uuid;
  v_demo_user_id uuid;
  v_device_id uuid := '11111111-1111-4111-8111-111111111111';
  v_api_key_plain text := 'sdl_demo_key_ganti_di_produksi';
begin
  for v_acc in select * from jsonb_array_elements(v_accounts)
  loop
    select id into v_user_id from auth.users where email = v_acc->>'email' limit 1;

    if v_user_id is null then
      v_user_id := (v_acc->>'id')::uuid;

      insert into auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        confirmation_token,
        recovery_token,
        email_change_token_new,
        email_change
      ) values (
        '00000000-0000-0000-0000-000000000000',
        v_user_id,
        'authenticated',
        'authenticated',
        v_acc->>'email',
        extensions.crypt(v_password, extensions.gen_salt('bf')),
        now(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('full_name', v_acc->>'full_name'),
        now(),
        now(),
        '',
        '',
        '',
        ''
      );

      insert into auth.identities (
        id,
        user_id,
        identity_data,
        provider,
        provider_id,
        last_sign_in_at,
        created_at,
        updated_at
      ) values (
        gen_random_uuid(),
        v_user_id,
        jsonb_build_object('sub', v_user_id::text, 'email', v_acc->>'email', 'email_verified', true),
        'email',
        v_user_id::text,
        now(),
        now(),
        now()
      ) on conflict do nothing;
    else
      update auth.users
      set
        encrypted_password = extensions.crypt(v_password, extensions.gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        updated_at = now()
      where id = v_user_id;
    end if;

    insert into public.profiles (id, full_name, email)
    values (v_user_id, v_acc->>'full_name', v_acc->>'email')
    on conflict (id) do update set full_name = excluded.full_name, email = excluded.email;

    if v_acc->>'email' = 'demo@smartdisclock.id' then
      v_demo_user_id := v_user_id;
    end if;
  end loop;

  insert into public.devices (
    id,
    owner_id,
    device_name,
    api_key_hash,
    is_locked,
    is_alarm_active,
    is_protection_enabled,
    battery_percent,
    battery_voltage,
    last_seen_at,
    updated_at
  ) values (
    v_device_id,
    v_demo_user_id,
    'Motor Kampus Demo',
    encode(sha256(convert_to(v_api_key_plain, 'UTF8')), 'hex'),
    true,
    false,
    true,
    86,
    4.06,
    now(),
    now()
  ) on conflict (id) do nothing;

  if not exists (select 1 from public.activity_logs where device_id = v_device_id) then
    insert into public.activity_logs (device_id, event_type, title, description, duration_seconds, occurred_at)
    values
      (v_device_id, 'SYSTEM_ON', 'Proteksi Alarm Diaktifkan', 'Dikonfirmasi perangkat', null, now() - interval '2 days'),
      (v_device_id, 'LOCKED', 'Silinder Dekkson Terkunci', 'Limit switch Pin 14', null, now() - interval '1 day 6 hours'),
      (v_device_id, 'ALARM_ON', 'Alarm Menyala', 'Sensor getar SW-420 Pin 27', null, now() - interval '1 day 3 hours'),
      (v_device_id, 'ALARM_OFF', 'Alarm Berhenti', 'Auto-off 15 detik', 15, now() - interval '1 day 3 hours' + interval '15 seconds'),
      (v_device_id, 'UNLOCKED', 'Silinder Dekkson Dibuka', 'Limit switch Pin 14', null, now() - interval '18 hours'),
      (v_device_id, 'LOCKED', 'Silinder Dekkson Terkunci', 'Limit switch Pin 14', null, now() - interval '6 hours'),
      (v_device_id, 'ALARM_ON', 'Alarm Menyala', 'Sensor getar SW-420 Pin 27', null, now() - interval '2 hours'),
      (v_device_id, 'ALARM_OFF', 'Alarm Berhenti', 'Perintah dari pemilik', 7, now() - interval '2 hours' + interval '7 seconds');
  end if;

  if not exists (select 1 from public.telemetry_snapshots where device_id = v_device_id) then
    insert into public.telemetry_snapshots (device_id, battery_percent, battery_voltage, recorded_at)
    values
      (v_device_id, 94, 4.14, now() - interval '2 days'),
      (v_device_id, 90, 4.10, now() - interval '1 day'),
      (v_device_id, 86, 4.06, now() - interval '10 minutes');
  end if;
end $$;
