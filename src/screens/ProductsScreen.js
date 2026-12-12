import { Ionicons } from '@expo/vector-icons'
import { useLayoutEffect, useMemo, useState } from 'react'
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import ProductCard from '../components/ProductCard'
import { Chip, ErrorView, Loading } from '../components/ui'
import { DEPARTMENTS } from '../config'
import { useAuth } from '../context/AuthContext'
import { useProducts } from '../context/ProductsContext'
import { colors, radius } from '../theme'

export default function ProductsScreen({ navigation }) {
  const { items, status, error, reload } = useProducts()
  const { token } = useAuth()
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('All')

  // logged-in users get a "+" button in the header to add a product
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: token
        ? () => (
            <Pressable role="button" aria-label="Add a product" onPress={() => navigation.navigate('ProductForm')} hitSlop={10}>
              <Ionicons name="add-circle-outline" size={28} color={colors.accent} />
            </Pressable>
          )
        : undefined,
    })
  }, [navigation, token])

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return items.filter((p) =>
      (dept === 'All' || p.category === dept) &&
      (!s || [p.title, p.brand, p.category].filter(Boolean).join(' ').toLowerCase().includes(s)))
  }, [items, q, dept])

  if (items.length === 0 && status !== 'failed') return <Loading text="Loading products…" />
  if (items.length === 0) return <ErrorView message={error} onRetry={reload} />

  const header = (
    <View style={{ gap: 12, paddingBottom: 12 }}>
      <View style={s.search}>
        <Ionicons name="search-outline" size={18} color={colors.muted} />
        <TextInput aria-label="Search" placeholder="Search phones, laptops, tablets" placeholderTextColor={colors.muted}
          value={q} onChangeText={setQ} style={s.searchInput} returnKeyType="search" />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {['All', ...DEPARTMENTS].map((d) => <Chip key={d} label={d} on={dept === d} onPress={() => setDept(d)} />)}
      </ScrollView>
      <Text style={{ color: colors.muted }}>{list.length} {list.length === 1 ? 'product' : 'products'}{dept !== 'All' && ` in ${dept}`}</Text>
      {error && (
        <View style={s.banner} role="alert">
          <Text style={{ color: colors.text }}>Could not refresh: {error}</Text>
        </View>
      )}
    </View>
  )

  return (
    <FlatList
      data={list}
      keyExtractor={(p) => p.id}
      numColumns={2}
      columnWrapperStyle={{ justifyContent: 'space-between' }}
      contentContainerStyle={{ padding: 16 }}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={header}
      ListEmptyComponent={<Text style={s.empty}>No product matches your search.</Text>}
      refreshing={status === 'loading'}
      onRefresh={reload} // pull down to refresh
      renderItem={({ item }) => <ProductCard product={item} onPress={() => navigation.navigate('ProductDetails', { productId: item.id })} />}
      style={{ backgroundColor: colors.bg }}
    />
  )
}

const s = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill, paddingHorizontal: 16 },
  searchInput: { flex: 1, color: colors.text, paddingVertical: 11, fontSize: 16 },
  banner: { borderWidth: 1, borderColor: colors.danger, backgroundColor: 'rgba(244,63,94,0.12)', borderRadius: radius.md, padding: 10 },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 40 },
})
