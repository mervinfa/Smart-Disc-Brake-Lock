// Batas aman di bawah 2048 byte per item expo-secure-store.
export const MAX_CHUNK_BYTES = 1800;

export interface KeyValueStorage {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
}

export function splitIntoChunks(value: string, maxBytes: number = MAX_CHUNK_BYTES): string[] {
  if (value.length === 0) return [""];

  const encoder = new TextEncoder();
  const chunks: string[] = [];
  let current = "";
  let currentBytes = 0;

  for (const char of value) {
    const charBytes = encoder.encode(char).length;
    if (currentBytes + charBytes > maxBytes && current.length > 0) {
      chunks.push(current);
      current = char;
      currentBytes = charBytes;
    } else {
      current += char;
      currentBytes += charBytes;
    }
  }

  if (current.length > 0) {
    chunks.push(current);
  }

  return chunks;
}

export function joinChunks(chunks: string[]): string {
  return chunks.join("");
}

function countKey(key: string): string {
  return `${key}__chunks`;
}

function chunkKey(key: string, index: number): string {
  return `${key}__chunk_${index}`;
}

export function createChunkedStorage(
  backend: KeyValueStorage,
  maxBytes: number = MAX_CHUNK_BYTES
): KeyValueStorage {
  async function clearChunks(key: string): Promise<void> {
    const rawCount = await backend.getItem(countKey(key));
    const count = rawCount ? Number.parseInt(rawCount, 10) : 0;
    if (Number.isInteger(count) && count > 0) {
      for (let i = 0; i < count; i += 1) {
        await backend.removeItem(chunkKey(key, i));
      }
    }
    await backend.removeItem(countKey(key));
    await backend.removeItem(key);
  }

  return {
    async getItem(key: string): Promise<string | null> {
      const rawCount = await backend.getItem(countKey(key));
      if (!rawCount) {
        return backend.getItem(key);
      }

      const count = Number.parseInt(rawCount, 10);
      if (!Number.isInteger(count) || count <= 0) {
        return null;
      }

      const chunks: string[] = [];
      for (let i = 0; i < count; i += 1) {
        const part = await backend.getItem(chunkKey(key, i));
        if (part === null) {
          return null;
        }
        chunks.push(part);
      }

      return joinChunks(chunks);
    },

    async setItem(key: string, value: string): Promise<void> {
      await clearChunks(key);
      const chunks = splitIntoChunks(value, maxBytes);

      if (chunks.length === 1) {
        await backend.setItem(key, chunks[0] ?? "");
        return;
      }

      for (let i = 0; i < chunks.length; i += 1) {
        await backend.setItem(chunkKey(key, i), chunks[i] ?? "");
      }
      await backend.setItem(countKey(key), String(chunks.length));
    },

    async removeItem(key: string): Promise<void> {
      await clearChunks(key);
    },
  };
}
