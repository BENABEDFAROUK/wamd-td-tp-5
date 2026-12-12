import { StyleSheet, Text, View } from 'react-native'
import { Button } from '../components/ui'
import { API_URL } from '../config'
import { useAuth } from '../context/AuthContext'
import { colors, radius } from '../theme'

export default function AccountScreen({ navigation }) {
  const { token, user, logout, showLogin } = useAuth()
  return (
    <View style={s.wrap}>
      {token ? (
        <>
          <View style={s.card}>
            <View style={s.avatar}><Text style={s.avatarText}>{user?.name?.[0]?.toUpperCase()}</Text></View>
            <Text style={s.name}>{user?.name}</Text>
            <Text style={s.muted}>{user?.email}</Text>
          </View>
          <Text style={s.muted}>You are logged in. Your token lets you add, edit and delete products.</Text>
          <Button title="Add a product" onPress={() => navigation.navigate('Shop', { screen: 'ProductForm', initial: false })} />
          <Button title="Log out" variant="outline" onPress={logout} />
        </>
      ) : (
        <>
          <Text style={s.name}>You are browsing as a guest</Text>
          <Text style={s.muted}>Log in to add, edit and delete products.</Text>
          <Button title="Log in or register" onPress={showLogin} />
        </>
      )}
      <Text style={s.api}>API: {API_URL}</Text>
    </View>
  )
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg, padding: 20, gap: 14 },
  card: { alignItems: 'center', padding: 20, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, gap: 4 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  avatarText: { color: colors.onAccent, fontSize: 28, fontWeight: '800' },
  name: { color: colors.text, fontSize: 20, fontWeight: '700' },
  muted: { color: colors.muted },
  api: { color: colors.muted, fontSize: 12, marginTop: 'auto', textAlign: 'center' },
})
