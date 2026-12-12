import { Ionicons } from '@expo/vector-icons'
import { useEffect, useRef, useState } from 'react'
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Button, Stars } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useProducts } from '../context/ProductsContext'
import { colors, DEPT_COLORS, radius } from '../theme'
import { confirmAction, notify } from '../utils/dialogs'
import { discountOf, formatDzd, fullName } from '../utils/format'

export default function ProductDetailsScreen({ route, navigation }) {
  const { items, remove } = useProducts()
  const { token, handleExpired } = useAuth()
  const cart = useCart()
  const p = items.find((x) => x.id === route.params.productId)
  const [img, setImg] = useState(0)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [busy, setBusy] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  if (!p) {
    return (
      <View style={s.missing}>
        <Text style={s.title}>This product no longer exists.</Text>
        <Button title="Back to the shop" onPress={() => navigation.goBack()} style={{ marginTop: 16 }} />
      </View>
    )
  }

  const accent = DEPT_COLORS[p.category] || colors.accent
  const d = discountOf(p)
  const inCart = cart.lines.find((l) => l.id === p.id)?.qty || 0
  const stockText = p.stock === 0 ? 'Sold out' : p.stock < 5 ? `Only ${p.stock} left` : 'In stock'
  const photos = p.images.length ? p.images : [p.thumbnail]

  const addToCart = () => {
    cart.add(p, qty)
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1600)
  }

  const del = () => confirmAction('Delete product', `Delete ${fullName(p)}? This cannot be undone.`, async () => {
    setBusy(true)
    try {
      await remove(p.id, token) // protected request: sends the JWT
      navigation.goBack()
    } catch (e) {
      if (!handleExpired(e)) notify('Could not delete the product', e.message)
    } finally {
      setBusy(false)
    }
  })

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={s.wrap}>
      <View style={[s.mainImg, { borderColor: accent + '66' }]}>
        <Image source={{ uri: photos[img] }} style={{ flex: 1, margin: 18 }} resizeMode="contain" />
      </View>
      {photos.length > 1 && (
        <View style={s.thumbs}>
          {photos.map((src, i) => (
            <Pressable key={src} role="button" aria-label={`Photo ${i + 1}`} onPress={() => setImg(i)} style={[s.thumb, i === img && { borderColor: colors.accent }]}>
              <Image source={{ uri: src }} style={{ flex: 1 }} resizeMode="contain" />
            </Pressable>
          ))}
        </View>
      )}

      <Text style={[s.brand, { color: accent }]}>{p.brand}{p.brand ? ', ' : ''}{p.category}</Text>
      <Text style={s.title}>{p.title}</Text>
      <Stars rating={p.rating} reviews={p.reviews} />
      <View style={s.priceRow}>
        <Text style={s.price}>{formatDzd(p.price)}</Text>
        {p.oldPrice && <Text style={s.old}>{formatDzd(p.oldPrice)}</Text>}
        {d > 0 && <Text style={s.save}>Save {d}%</Text>}
      </View>
      <Text style={s.desc}>{p.description}</Text>
      <Text style={[s.stock, p.stock < 5 && { color: colors.danger }]}>{stockText}{inCart > 0 && ` · ${inCart} in your cart`}</Text>

      <View style={s.buy}>
        <View style={s.stepper}>
          <Pressable role="button" aria-label="Decrease" onPress={() => setQty((q) => Math.max(1, q - 1))} style={s.stepBtn}><Ionicons name="remove" size={20} color={colors.text} /></Pressable>
          <Text style={s.qty} aria-label="Quantity">{qty}</Text>
          <Pressable role="button" aria-label="Increase" onPress={() => setQty((q) => Math.min(p.stock, q + 1))} style={s.stepBtn}><Ionicons name="add" size={20} color={colors.text} /></Pressable>
        </View>
        <Button title={added ? 'Added to cart ✓' : 'Add to cart'} onPress={addToCart} disabled={p.stock === 0} style={{ flex: 1 }} />
      </View>

      <View style={s.perks}>
        {['Brand new, never used', 'Pay on delivery', '48h delivery in Algiers and Oran', 'Easy returns within 7 days'].map((t) => (
          <Text key={t} style={s.perk}>• {t}</Text>
        ))}
      </View>

      {token && (
        <View style={s.admin}>
          <Text style={s.adminTitle}>Manage this product</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button title="Edit" variant="outline" small onPress={() => navigation.navigate('ProductForm', { productId: p.id })} style={{ flex: 1 }} />
            <Button title="Delete" variant="danger" small loading={busy} onPress={del} style={{ flex: 1 }} />
          </View>
        </View>
      )}
    </ScrollView>
  )
}

const s = StyleSheet.create({
  wrap: { padding: 16, gap: 8, paddingBottom: 40 },
  missing: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24 },
  mainImg: { aspectRatio: 1, backgroundColor: colors.raised, borderRadius: radius.lg, borderWidth: 1 },
  thumbs: { flexDirection: 'row', gap: 10, justifyContent: 'center', marginVertical: 6 },
  thumb: { width: 60, height: 60, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: 4, backgroundColor: colors.surface },
  brand: { fontWeight: '600', marginTop: 8 },
  title: { color: colors.text, fontSize: 26, fontWeight: '800' },
  priceRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 6 },
  price: { color: colors.accentSoft, fontSize: 24, fontWeight: '800' },
  old: { color: colors.muted, textDecorationLine: 'line-through' },
  save: { backgroundColor: colors.accent, color: colors.onAccent, fontWeight: '700', paddingHorizontal: 10, paddingVertical: 2, borderRadius: radius.pill, overflow: 'hidden' },
  desc: { color: colors.muted, lineHeight: 22, marginTop: 6 },
  stock: { color: colors.ok, marginTop: 4 },
  buy: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill, backgroundColor: colors.surface },
  stepBtn: { width: 42, height: 48, alignItems: 'center', justifyContent: 'center' },
  qty: { color: colors.text, minWidth: 26, textAlign: 'center', fontSize: 16 },
  perks: { marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line, gap: 4 },
  perk: { color: colors.muted },
  admin: { marginTop: 18, padding: 14, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, backgroundColor: colors.surface, gap: 10 },
  adminTitle: { color: colors.text, fontWeight: '700' },
})
