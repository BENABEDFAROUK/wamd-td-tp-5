import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { colors, radius } from '../theme'
import { API_URL } from '../config'

export function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, small = false, style }) {
  const off = disabled || loading
  return (
    <Pressable
      role="button"
      aria-label={title}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [s.btn, small && s.btnSmall, s[variant], pressed && { opacity: 0.8 }, off && { opacity: 0.5 }, style]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.onAccent : colors.accent} />
      ) : (
        <Text style={[s.btnText, variant === 'primary' && { color: colors.onAccent }, variant === 'danger' && { color: colors.danger }]}>{title}</Text>
      )}
    </Pressable>
  )
}

export function Field({ label, style, ...props }) {
  return (
    <View style={[{ gap: 6 }, style]}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        aria-label={label}
        placeholderTextColor={colors.muted}
        style={[s.input, props.multiline && { minHeight: 96, textAlignVertical: 'top' }]}
        {...props}
      />
    </View>
  )
}

export function Chip({ label, on, onPress }) {
  return (
    <Pressable role="button" aria-label={label} aria-pressed={on} onPress={onPress} style={[s.chip, on && s.chipOn]}>
      <Text style={[s.chipText, on && { color: colors.onAccent }]}>{label}</Text>
    </Pressable>
  )
}

export function ErrorBox({ error }) {
  if (!error) return null
  return (
    <View style={s.errorBox} role="alert">
      <Text style={s.errorTitle}>{error.message}</Text>
      {error.details?.map((d) => <Text key={d} style={s.errorDetail}>• {d}</Text>)}
    </View>
  )
}

export function Loading({ text = 'Loading…' }) {
  return (
    <View style={s.center} aria-busy="true">
      <ActivityIndicator size="large" color={colors.accent} />
      <Text style={{ color: colors.muted, marginTop: 12 }}>{text}</Text>
    </View>
  )
}

export function ErrorView({ message, onRetry }) {
  return (
    <View style={s.center} role="alert">
      <Text style={s.errorHeading}>We could not load the products</Text>
      <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 8 }}>{message}</Text>
      <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 8, fontSize: 12 }}>API address: {API_URL}</Text>
      <Button title="Try again" onPress={onRetry} style={{ marginTop: 20, alignSelf: 'stretch' }} />
    </View>
  )
}

export function Stars({ rating = 0, reviews }) {
  const full = Math.round(rating)
  return (
    <Text aria-label={`${rating} out of 5`} style={{ color: colors.star, fontSize: 13 }}>
      {'★'.repeat(full)}<Text style={{ color: colors.line }}>{'★'.repeat(5 - full)}</Text>
      {reviews !== undefined && <Text style={{ color: colors.muted }}> ({reviews})</Text>}
    </Text>
  )
}

const s = StyleSheet.create({
  btn: { minHeight: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, borderWidth: 1, borderColor: 'transparent' },
  btnSmall: { minHeight: 38, paddingHorizontal: 16 },
  btnText: { color: colors.accentSoft, fontWeight: '600', fontSize: 15 },
  primary: { backgroundColor: colors.accent },
  outline: { borderColor: colors.accent },
  danger: { borderColor: colors.danger },
  label: { color: colors.muted, fontSize: 13 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 11, color: colors.text, fontSize: 16 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { color: colors.text, fontWeight: '500' },
  errorBox: { borderWidth: 1, borderColor: colors.danger, backgroundColor: 'rgba(244,63,94,0.12)', borderRadius: radius.md, padding: 12, gap: 4 },
  errorTitle: { color: colors.text, fontWeight: '600' },
  errorDetail: { color: colors.muted, fontSize: 13 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  errorHeading: { color: colors.text, fontSize: 20, fontWeight: '700', textAlign: 'center' },
})
