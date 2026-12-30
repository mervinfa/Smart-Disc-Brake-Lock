import { describe, expect, it } from "vitest";
import {
  createChunkedStorage,
  joinChunks,
  MAX_CHUNK_BYTES,
  splitIntoChunks,
  type KeyValueStorage,
} from "../chunk-storage";

function createMemoryBackend(): { backend: KeyValueStorage; store: Map<string, string> } {
  const store = new Map<string, string>();
  const backend: KeyValueStorage = {
    async getItem(key) {
      return store.get(key) ?? null;
    },
    async setItem(key, value) {
      store.set(key, value);
    },
    async removeItem(key) {
      store.delete(key);
    },
  };
  return { backend, store };
}

describe("secure-storage chunking", () => {
  it("memecah payload besar menjadi potongan di bawah 2048 byte", () => {
    const payload = "a".repeat(5000);
    const chunks = splitIntoChunks(payload, MAX_CHUNK_BYTES);
    expect(chunks.length).toBe(3);
    for (const chunk of chunks) {
      expect(new TextEncoder().encode(chunk).length).toBeLessThan(2048);
    }
    expect(joinChunks(chunks)).toBe(payload);
  });

  it("menyimpan, membaca, menimpa, dan menghapus sesi terpecah dengan bersih", async () => {
    const { backend, store } = createMemoryBackend();
    const storage = createChunkedStorage(backend, 100);

    const longSession = JSON.stringify({
      access_token: "x".repeat(160),
      refresh_token: "y".repeat(160),
    });

    await storage.setItem("sb-session", longSession);
    expect(await storage.getItem("sb-session")).toBe(longSession);
    expect(store.get("sb-session__chunks")).toBeDefined();

    await storage.setItem("sb-session", "short");
    expect(await storage.getItem("sb-session")).toBe("short");
    expect(store.get("sb-session__chunks")).toBeUndefined();
    expect(store.get("sb-session__chunk_0")).toBeUndefined();

    await storage.removeItem("sb-session");
    expect(await storage.getItem("sb-session")).toBeNull();
    expect(store.size).toBe(0);
  });
});
