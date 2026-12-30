#pragma once

// Salin berkas ini menjadi secrets.h (sudah masuk .gitignore) dan isi nilainya.
#define WIFI_SSID "nama-wifi"
#define WIFI_PASSWORD "password-wifi"
#define DEVICE_ID "00000000-0000-0000-0000-000000000000"
#define DEVICE_API_KEY "sdl_ganti_dengan_api_key_perangkat"
#define FUNCTION_URL "https://your-project-ref.supabase.co/functions/v1/device"

// Sertifikat root CA PEM untuk verifikasi TLS (wajib).
static const char ROOT_CA_PEM[] =
    "-----BEGIN CERTIFICATE-----\n"
    "TEMPEL_ROOT_CA_PEM_DI_SINI\n"
    "-----END CERTIFICATE-----\n";
