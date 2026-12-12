import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Button, Chip, ErrorBox, Field } from '../components/ui'
import { DEPARTMENTS } from '../config'
import { useAuth } from '../context/AuthContext'
import { useProducts } from '../context/ProductsContext'
import { colors } from '../theme'
import { notify } from '../utils/dialogs'

const EMPTY = { name: '', brand: '', description: '', price: '', oldPrice: '', category: DEPARTMENTS[0], imageUrl: '', stock: '' }
const toForm = (p) => ({ name: p.name, brand: p.brand || '', description: p.description, price: String(p.price), oldPrice: p.oldPrice ? String(p.oldPrice) : '', category: p.category, imageUrl: p.imageUrl, stock: String(p.stock) })

export default function ProductFormScreen({ route, navigation }) {
  const { items, create, update } = useProducts()
  const { token, handleExpired } = useAuth()
  const product = route.params?.productId ? items.find((p) => p.id === route.params.productId) : null
  const isNew = !product
  const [form, setForm] = useState(product ? toForm(product) : EMPTY)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      if (isNew) await create(form, token) // protected request: sends the JWT
      else await update(product.id, form, token)
      notify(isNew ? 'Product created' : 'Product updated')
      if (isNew) navigation.navigate('Shop', { screen: 'Products' }) // show the new product in the list
      else navigation.goBack()
    } catch (e) {
      if (!handleExpired(e)) setError({ message: e.message, details: e.details })
    } finally {
      setBusy(false)
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
        <Field label="Name" value={form.name} onChangeText={set('name')} />
        <Field label="Brand" value={form.brand} onChangeText={set('brand')} />
        <View style={{ gap: 6 }}>
          <Text style={{ color: colors.muted, fontSize: 13 }}>Department</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {DEPARTMENTS.map((d) => <Chip key={d} label={d} on={form.category === d} onPress={() => set('category')(d)} />)}
          </View>
        </View>
        <Field label="Price (DA)" value={form.price} onChangeText={set('price')} keyboardType="numeric" />
        <Field label="Old price (optional)" value={form.oldPrice} onChangeText={set('oldPrice')} keyboardType="numeric" />
        <Field label="Stock" value={form.stock} onChangeText={set('stock')} keyboardType="numeric" />
        <Field label="Image link" value={form.imageUrl} onChangeText={set('imageUrl')} autoCapitalize="none" keyboardType="url" autoCorrect={false} placeholder="https://..." />
        <Field label="Description" value={form.description} onChangeText={set('description')} multiline />
        <ErrorBox error={error} />
        <Button title={isNew ? 'Create product' : 'Save changes'} onPress={submit} loading={busy} />
        <Button title="Cancel" variant="outline" onPress={() => navigation.goBack()} disabled={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({ wrap: { padding: 16, gap: 14, paddingBottom: 40 } })
