import * as SecureStore from "expo-secure-store";
import { createChunkedStorage, type KeyValueStorage } from "./chunk-storage";

const expoSecureBackend: KeyValueStorage = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};

export const secureStorageAdapter = createChunkedStorage(expoSecureBackend);
