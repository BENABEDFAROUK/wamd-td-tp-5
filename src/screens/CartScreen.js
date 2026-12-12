import { Ionicons } from '@expo/vector-icons'
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { Button } from '../components/ui'
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD } from '../config'
import { useCart } from '../context/CartContext'
import { colors, radius } from '../theme'
import { notify } from '../utils/dialogs'
import { formatDzd, fullName } from '../utils/format'

export default function CartScreen({ navigation }) {
  const { lines, subtotal, setQty, remove, clear } = useCart()
  const free = subtotal >= FREE_DELIVERY_THRESHOLD
  const delivery = lines.length === 0 || free ? 0 : DELIVERY_FEE
  const total = subtotal + delivery

  if (lines.length === 0) {
    return (
      <View style={s.empty}>
        <Ionicons name="cart-outline" size={56} color={colors.muted} />
        <Text style={s.emptyText}>Your cart is empty.</Text>
        <Button title="Continue shopping" onPress={() => navigation.navigate('Shop')} />
      </View>
    )
  }

  const placeOrder = () => {
    notify('Order placed', `Thank you! Pay ${formatDzd(total)} on delivery.`)
    clear()
  }

  const footer = (
    <View style={s.summary}>
      <View style={s.row}><Text style={s.muted}>Subtotal</Text><Text style={s.val}>{formatDzd(subtotal)}</Text></View>
      <View style={s.row}><Text style={s.muted}>Delivery</Text><Text style={s.val}>{delivery ? formatDzd(delivery) : 'Free'}</Text></View>
      <View style={[s.row, s.totalRow]}><Text style={s.totalLabel}>Total, paid on delivery</Text><Text style={s.total}>{formatDzd(total)}</Text></View>
      <Button title="Place order" onPress={placeOrder} />
      <Pressable role="button" aria-label="Empty cart" onPress={clear} style={{ alignSelf: 'center', padding: 8 }}>
        <Text style={{ color: colors.accentSoft, textDecorationLine: 'underline' }}>Empty cart</Text>
      </Pressable>
    </View>
  )

  return (
    <FlatList
      data={lines}
      keyExtractor={(l) => l.id}
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16 }}
      ListHeaderComponent={
        <View style={s.freeBar}>
          <Text style={{ color: colors.text }}>{free ? 'Delivery is free on this order.' : `Add ${formatDzd(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery.`}</Text>
          <View style={s.meter}><View style={[s.meterFill, { width: `${Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100)}%` }]} /></View>
        </View>
      }
      ListFooterComponent={footer}
      renderItem={({ item: l }) => (
        <View style={s.line}>
          <Image source={{ uri: l.thumbnail }} style={s.img} resizeMode="contain" />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.name} numberOfLines={2}>{fullName(l)}</Text>
            <Text style={s.muted}>{formatDzd(l.price)}</Text>
            <View style={s.stepper}>
              <Pressable role="button" aria-label={`Decrease ${l.title}`} onPress={() => setQty(l.id, l.qty - 1)} style={s.stepBtn}><Ionicons name="remove" size={18} color={colors.text} /></Pressable>
              <Text style={s.qty}>{l.qty}</Text>
              <Pressable role="button" aria-label={`Increase ${l.title}`} disabled={l.qty >= l.stock} onPress={() => setQty(l.id, l.qty + 1)} style={[s.stepBtn, l.qty >= l.stock && { opacity: 0.4 }]}><Ionicons name="add" size={18} color={colors.text} /></Pressable>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <Text style={s.val}>{formatDzd(l.price * l.qty)}</Text>
            <Pressable role="button" aria-label={`Remove ${l.title}`} onPress={() => remove(l.id)} hitSlop={10}><Ionicons name="trash-outline" size={20} color={colors.danger} /></Pressable>
          </View>
        </View>
      )}
    />
  )
}

const s = StyleSheet.create({
  empty: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 },
  emptyText: { color: colors.muted, fontSize: 16 },
  freeBar: { padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, marginBottom: 8, gap: 8 },
  meter: { height: 6, borderRadius: 3, backgroundColor: colors.raised, overflow: 'hidden' },
  meterFill: { height: 6, backgroundColor: colors.accent },
  line: { flexDirection: 'row', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line },
  img: { width: 72, height: 80 },
  name: { color: colors.text, fontWeight: '600', fontSize: 15 },
  muted: { color: colors.muted },
  val: { color: colors.text, fontWeight: '700' },
  stepper: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill, backgroundColor: colors.surface },
  stepBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  qty: { color: colors.text, minWidth: 22, textAlign: 'center' },
  summary: { marginTop: 16, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  totalRow: { paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.line },
  totalLabel: { color: colors.text, fontSize: 16 },
  total: { color: colors.accentSoft, fontSize: 18, fontWeight: '800' },
})
