import { createServiceSupabase } from "./supabase";

export async function consumeRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const service = createServiceSupabase();
  const { data, error } = await service.rpc("consume_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  return !error && data === true;
}
