import { createServiceSupabase } from "./supabase";

export type RateLimitStatus = "allowed" | "limited" | "error";

export async function consumeRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitStatus> {
  try {
    const service = createServiceSupabase();
    const { data, error } = await service.rpc("consume_rate_limit", {
      p_key: key,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error) return "error";
    return data === true ? "allowed" : "limited";
  } catch {
    return "error";
  }
}
