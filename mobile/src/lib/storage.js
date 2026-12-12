import AsyncStorage from '@react-native-async-storage/async-storage'

export const STORAGE_KEYS = {
  auth: 'webmarket.auth',
  cart: 'webmarket.cart',
  apiBaseUrl: 'webmarket.apiBaseUrl',
}

export async function readJson(key, fallback = null) {
  try {
    const raw = await AsyncStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export async function writeJson(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Persistence is best-effort: the in-memory state still works.
  }
}

export async function removeKey(key) {
  try {
    await AsyncStorage.removeItem(key)
  } catch {
    // Ignore storage failures.
  }
}
