import Constants from 'expo-constants'
import { Platform } from 'react-native'

const PORT = 3000

// Where is the backend? A phone cannot use "localhost" (that would be the phone itself).
// 1) EXPO_PUBLIC_API_URL in .env wins if you set it.
// 2) With Expo Go, the Expo dev server runs on your computer: the backend is on that same address.
// 3) Android emulator: 10.0.2.2 is the emulator's name for your computer.
function guessApiUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL
  if (fromEnv) return fromEnv.replace(/\/$/, '')
  const hostUri = Constants.expoConfig?.hostUri
  const host = hostUri ? hostUri.split(':')[0] : ''
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return `http://${host}:${PORT}/api`
  if (Platform.OS === 'android') return `http://10.0.2.2:${PORT}/api`
  return `http://localhost:${PORT}/api`
}

export const API_URL = guessApiUrl()
export const DEPARTMENTS = ['Phones', 'Laptops', 'Tablets']
export const FREE_DELIVERY_THRESHOLD = 60000 // DZD
export const DELIVERY_FEE = 1200 // DZD
