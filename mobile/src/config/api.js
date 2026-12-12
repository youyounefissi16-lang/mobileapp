import AsyncStorage from '@react-native-async-storage/async-storage'
import Constants from 'expo-constants'
import { Platform } from 'react-native'
import { STORAGE_KEYS } from '../lib/storage'

const FALLBACK_PORT = 3000

function isLoopback(host) {
  return !host || host === 'localhost' || host === '127.0.0.1' || host === '::1'
}

function computeDefaultBaseUrl() {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim()
  if (envUrl) return normalizeBaseUrl(envUrl)

  // In Expo Go, hostUri points at the dev machine (e.g. 192.168.1.20:8081).
  // In a release APK it is undefined, so Android falls back to the emulator's
  // host alias. A physical phone can change this at runtime in Account.
  const hostUri =
    Constants.expoConfig?.hostUri ??
    Constants.expoGoConfig?.debuggerHost ??
    Constants.manifest2?.extra?.expoGo?.debuggerHost ??
    null
  const host = hostUri ? String(hostUri).split(':')[0] : null

  if (Platform.OS === 'android' && isLoopback(host)) {
    return `http://10.0.2.2:${FALLBACK_PORT}/api`
  }
  if (!isLoopback(host)) {
    return `http://${host}:${FALLBACK_PORT}/api`
  }
  return `http://localhost:${FALLBACK_PORT}/api`
}

export function normalizeBaseUrl(raw) {
  let value = String(raw ?? '').trim()
  if (!value) return null
  if (!/^https?:\/\//i.test(value)) value = `http://${value}`
  value = value.replace(/\/+$/, '')
  if (!/\/api$/i.test(value)) value = `${value}/api`
  return value
}

let currentBaseUrl = computeDefaultBaseUrl()

export const DEFAULT_API_BASE_URL = computeDefaultBaseUrl()

export function getApiBaseUrl() {
  return currentBaseUrl
}

export async function loadApiBaseUrl() {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEYS.apiBaseUrl)
    const normalized = normalizeBaseUrl(saved)
    if (normalized) currentBaseUrl = normalized
  } catch {
    // Keep the computed default.
  }
  return currentBaseUrl
}

export async function saveApiBaseUrl(raw) {
  const normalized = normalizeBaseUrl(raw)
  if (!normalized) {
    throw new Error('Enter a server URL, for example http://192.168.1.20:3000/api')
  }
  currentBaseUrl = normalized
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.apiBaseUrl, normalized)
  } catch {
    // The in-memory setting still applies for this session.
  }
  return normalized
}

export async function resetApiBaseUrl() {
  currentBaseUrl = DEFAULT_API_BASE_URL
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.apiBaseUrl)
  } catch {
    // Ignore storage failures.
  }
  return currentBaseUrl
}
