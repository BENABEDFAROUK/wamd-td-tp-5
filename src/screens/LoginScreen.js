import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Button, ErrorBox, Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { colors, radius } from '../theme'

const EMPTY = { name: '', email: '', password: '' }

export default function LoginScreen() {
  const { login, register, continueAsGuest } = useAuth()
  const insets = useSafeAreaInsets()
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [info, setInfo] = useState('')
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))

  const switchTo = (m) => { setMode(m); setError(null); setInfo('') }

  const submit = async () => {
    setBusy(true)
    setError(null)
    setInfo('')
    try {
      if (mode === 'register') {
        await register(form)
        // go to the login tab with the email already filled in
        setMode('login')
        setForm({ ...EMPTY, email: form.email })
        setInfo('Account created. You can log in now.')
      } else {
        await login(form.email, form.password) // on success the app shows the shop
      }
    } catch (e) {
      setError({ message: e.message, details: e.details })
    } finally {
      setBusy(false)
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[s.wrap, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
        <View style={s.logoBox}><Text style={s.logoX}>X</Text></View>
        <Text style={s.brand}>PHONE X</Text>
        <Text style={s.tagline}>Tech that moves with you.</Text>

        <View style={s.tabs} role="tablist">
          {[['login', 'Log in'], ['register', 'Register']].map(([m, label]) => (
            <Pressable key={m} role="tab" aria-selected={mode === m} aria-label={label} onPress={() => switchTo(m)} style={[s.tab, mode === m && s.tabOn]}>
              <Text style={[s.tabText, mode === m && { color: colors.onAccent }]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={{ gap: 14 }}>
          {mode === 'register' && <Field label="Full name" value={form.name} onChangeText={set('name')} autoComplete="name" />}
          <Field label="Email" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" autoComplete="email" autoCorrect={false} />
          <Field label="Password" value={form.password} onChangeText={set('password')} secureTextEntry autoCapitalize="none" />
          {mode === 'register' && <Text style={s.hint}>Use at least 8 characters.</Text>}
          {info !== '' && <Text style={s.info} role="status">{info}</Text>}
          <ErrorBox error={error} />
          <Button title={mode === 'login' ? 'Log in' : 'Create account'} onPress={submit} loading={busy} />
        </View>

        <Pressable role="button" aria-label="Continue as guest" onPress={continueAsGuest} style={{ alignSelf: 'center', padding: 12, marginTop: 8 }}>
          <Text style={{ color: colors.accentSoft, textDecorationLine: 'underline' }}>Continue as guest</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  wrap: { paddingHorizontal: 24, gap: 18 },
  logoBox: { alignSelf: 'center', width: 64, height: 88, borderRadius: 16, borderWidth: 4, borderColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  logoX: { color: colors.accentSoft, fontSize: 34, fontWeight: '800' },
  brand: { color: colors.accentSoft, textAlign: 'center', fontSize: 30, fontWeight: '800', letterSpacing: 4 },
  tagline: { color: colors.muted, textAlign: 'center', marginTop: -10 },
  tabs: { flexDirection: 'row', padding: 4, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  tab: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: radius.pill },
  tabOn: { backgroundColor: colors.accent },
  tabText: { color: colors.text, fontWeight: '600' },
  hint: { color: colors.muted, fontSize: 13 },
  info: { color: colors.ok },
})
