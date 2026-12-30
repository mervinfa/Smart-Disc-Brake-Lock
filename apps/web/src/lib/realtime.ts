import { createClient } from "@supabase/supabase-js";

interface CachedToken {
  accessToken: string;
  expiresAt: number;
}

let cached: CachedToken | null = null;

async function fetchRealtimeToken(): Promise<string> {
  if (cached && cached.expiresAt - Date.now() > 30_000) {
    return cached.accessToken;
  }
  const res = await fetch("/api/realtime-token", { cache: "no-store" });
  if (!res.ok) {
    cached = null;
    throw new Error("Gagal mengambil token realtime");
  }
  const body = (await res.json()) as {
    data: { accessToken: string; expiresAt: number };
  };
  cached = {
    accessToken: body.data.accessToken,
    expiresAt: body.data.expiresAt * 1000,
  };
  return cached.accessToken;
}

export function clearRealtimeTokenCache(): void {
  cached = null;
}

export function createRealtimeClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    return null;
  }
  return createClient(url, anonKey, {
    accessToken: fetchRealtimeToken,
  });
}
