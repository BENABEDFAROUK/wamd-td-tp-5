import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { colors, DEPT_COLORS, radius } from '../theme'
import { discountOf, formatDzd, fullName } from '../utils/format'
import { Stars } from './ui'

export default function ProductCard({ product: p, onPress }) {
  const { width } = useWindowDimensions()
  const w = (width - 16 * 2 - 12) / 2 // two cards per row
  const discount = discountOf(p)
  const accent = DEPT_COLORS[p.category] || colors.accent
  return (
    <Pressable role="button" aria-label={`View ${fullName(p)}`} onPress={onPress}
      style={({ pressed }) => [s.card, { width: w, borderColor: accent + '66' }, pressed && { opacity: 0.85 }]}>
      <View style={s.media}>
        <Image source={{ uri: p.thumbnail }} style={s.img} resizeMode="contain" />
        {discount > 0 && <Text style={s.tag}>-{discount}%</Text>}
        {p.stock === 0 && <Text style={[s.tag, s.soldOut]}>Sold out</Text>}
      </View>
      <View style={s.body}>
        <Text style={[s.brand, { color: accent }]} numberOfLines={1}>{p.brand}</Text>
        <Text style={s.title} numberOfLines={2}>{p.title}</Text>
        <Stars rating={p.rating} reviews={p.reviews} />
        <Text style={s.price}>{formatDzd(p.price)}</Text>
        {p.oldPrice && <Text style={s.oldPrice}>{formatDzd(p.oldPrice)}</Text>}
      </View>
    </Pressable>
  )
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1, borderRadius: radius.lg, overflow: 'hidden', marginBottom: 12 },
  media: { aspectRatio: 1, margin: 8, borderRadius: radius.md, backgroundColor: colors.raised },
  img: { flex: 1, margin: 10 },
  tag: { position: 'absolute', left: 8, top: 8, backgroundColor: colors.accent, color: colors.onAccent, fontWeight: '700', fontSize: 12, paddingHorizontal: 10, paddingVertical: 2, borderRadius: radius.pill, overflow: 'hidden' },
  soldOut: { left: undefined, right: 8, backgroundColor: colors.danger, color: '#fff' },
  body: { paddingHorizontal: 12, paddingBottom: 14, gap: 3 },
  brand: { fontSize: 12, fontWeight: '600' },
  title: { color: colors.text, fontSize: 16, fontWeight: '600', minHeight: 40 },
  price: { color: colors.accentSoft, fontWeight: '700', fontSize: 16, marginTop: 4 },
  oldPrice: { color: colors.muted, fontSize: 12, textDecorationLine: 'line-through' },
})
