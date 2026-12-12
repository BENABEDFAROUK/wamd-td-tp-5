import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api/endpoints'
import { notify } from '../utils/dialogs'

const KEY = 'phonex:auth'
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

// Small base64 reader (does not depend on atob), only used to read the token's expiry date.
function b64urlToString(input) {
  const s = input.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')
  let bits = 0
  let value = 0
  let out = ''
  for (const ch of s) {
    const i = B64.indexOf(ch)
    if (i < 0) throw new Error('bad base64')
    value = ((value << 6) | i) & 0xffffff
    bits += 6
    if (bits >= 8) { bits -= 8; out += String.fromCharCode((value >> bits) & 0xff) }
  }
  return out
}

// A saved token is only reused if it has not expired yet.
function tokenIsValid(token) {
  try {
    const payload = JSON.parse(b64urlToString(token.split('.')[1]))
    return typeof payload.exp !== 'number' || payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [ready, setReady] = useState(false) // true once we have read the saved login
  const [auth, setAuth] = useState({ token: null, user: null })
  const [guest, setGuest] = useState(false) // browsing without an account

  useEffect(() => {
    ;(async () => {
      try {
        const raw = JSON.parse((await AsyncStorage.getItem(KEY)) || 'null')
        if (raw?.token && raw.user && tokenIsValid(raw.token)) setAuth({ token: raw.token, user: raw.user })
      } catch { /* nothing saved */ }
      setReady(true)
    })()
  }, [])

  const save = async (next) => {
    setAuth(next)
    try {
      if (next.token) await AsyncStorage.setItem(KEY, JSON.stringify(next))
      else await AsyncStorage.removeItem(KEY)
    } catch { /* storage blocked */ }
  }

  const value = useMemo(() => {
    const logout = async () => { setGuest(false); await save({ token: null, user: null }) }
    return {
      ready,
      token: auth.token,
      user: auth.user,
      guest,
      login: async (email, password) => {
        const r = await authApi.login({ email: email.trim(), password })
        await save({ token: r.token, user: r.user })
        return r.user
      },
      register: (form) => authApi.register({ name: form.name.trim(), email: form.email.trim(), password: form.password }),
      logout,
      continueAsGuest: () => setGuest(true),
      showLogin: () => setGuest(false),
      // If the server says 401 (missing, wrong or expired token), log the user out. Returns true when it did.
      handleExpired: (err) => {
        if (err?.status !== 401) return false
        logout()
        notify('Session expired', 'Please log in again.')
        return true
      },
    }
  }, [ready, auth, guest])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
