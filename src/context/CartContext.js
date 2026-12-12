import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, useContext, useEffect, useReducer, useState } from 'react'
import { useProducts } from './ProductsContext'

const KEY = 'phonex:cart'

// Keep cart lines in line with the database: new price and stock, drop products that no longer exist.
const syncLines = (lines, products) => lines.flatMap((line) => {
  const p = products.find((x) => x.id === line.id)
  if (!p || p.stock <= 0) return []
  return [{ ...line, title: p.title, brand: p.brand, thumbnail: p.thumbnail, price: p.price, stock: p.stock, qty: Math.min(line.qty, p.stock) }]
})

function reducer(lines, a) {
  switch (a.type) {
    case 'load': return a.lines
    case 'sync': return syncLines(lines, a.products)
    case 'add': {
      const { product: p, qty } = a
      if (lines.some((l) => l.id === p.id)) return lines.map((l) => (l.id === p.id ? { ...l, qty: Math.min(l.qty + qty, p.stock) } : l))
      return [...lines, { id: p.id, title: p.title, brand: p.brand, thumbnail: p.thumbnail, price: p.price, stock: p.stock, qty: Math.min(qty, p.stock) }]
    }
    case 'setQty':
      if (a.qty <= 0) return lines.filter((l) => l.id !== a.id)
      return lines.map((l) => (l.id === a.id ? { ...l, qty: Math.min(a.qty, l.stock) } : l))
    case 'remove': return lines.filter((l) => l.id !== a.id)
    case 'clear': return []
    default: return lines
  }
}

const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)

export function CartProvider({ children }) {
  const { items, status } = useProducts()
  const [lines, dispatch] = useReducer(reducer, [])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    ;(async () => {
      try {
        const raw = JSON.parse((await AsyncStorage.getItem(KEY)) || '[]')
        if (Array.isArray(raw)) dispatch({ type: 'load', lines: raw.filter((l) => l && l.id && l.qty > 0 && l.price > 0) })
      } catch { /* nothing saved */ }
      setLoaded(true)
    })()
  }, [])

  useEffect(() => {
    if (!loaded) return
    AsyncStorage.setItem(KEY, JSON.stringify(lines)).catch(() => {})
  }, [lines, loaded])

  useEffect(() => {
    if (loaded && status === 'succeeded') dispatch({ type: 'sync', products: items })
  }, [items, status, loaded])

  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0)
  const value = {
    lines, count, subtotal,
    add: (product, qty = 1) => dispatch({ type: 'add', product, qty }),
    setQty: (id, qty) => dispatch({ type: 'setQty', id, qty }),
    remove: (id) => dispatch({ type: 'remove', id }),
    clear: () => dispatch({ type: 'clear' }),
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
