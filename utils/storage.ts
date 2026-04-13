import AsyncStorage from "@react-native-async-storage/async-storage";

export async function storageGetJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function storageSetJson<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // MVP：静默失败，避免阻塞主流程；后续可加 toast/log
  }
}

