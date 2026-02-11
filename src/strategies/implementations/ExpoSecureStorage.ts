import * as SecureStore from "expo-secure-store";
import { IStorageService } from "../interfaces/IStorageService";

export class ExpoSecureStorage implements IStorageService {
  async get(key: string): Promise<string | null> {
    return SecureStore.getItemAsync(key);
  }

  async set(key: string, value: string): Promise<void> {
    await SecureStore.setItemAsync(key, value);
  }

  async delete(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(key);
  }
}
