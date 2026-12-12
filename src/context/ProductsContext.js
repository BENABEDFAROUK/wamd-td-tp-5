import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { productsApi, toApi } from '../api/endpoints'

const ProductsContext = createContext(null)
export const useProducts = () => useContext(ProductsContext)

export function ProductsProvider({ children }) {
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('idle') // idle | loading | succeeded | failed
  const [error, setError] = useState(null)
  const busy = useRef(false)

  const load = useCallback(async () => {
    if (busy.current) return // never two loads at once
    busy.current = true
    setStatus('loading')
    setError(null)
    try {
      setItems(await productsApi.list())
      setStatus('succeeded')
    } catch (e) {
      setError(e.message)
      setStatus('failed')
    } finally {
      busy.current = false
    }
  }, [])

  useEffect(() => { load() }, [load])

  // Protected calls: they need the JWT.
  const create = async (form, token) => {
    const body = toApi(form)
    body.images = [body.imageUrl]
    const p = await productsApi.create(body, token)
    setItems((list) => [...list, p])
    return p
  }
  const update = async (id, form, token) => {
    const body = toApi(form)
    const old = items.find((p) => p.id === id)
    if (old && old.imageUrl !== body.imageUrl) body.images = [body.imageUrl] // new main photo
    const p = await productsApi.update(id, body, token)
    setItems((list) => list.map((x) => (x.id === p.id ? p : x)))
    return p
  }
  const remove = async (id, token) => {
    await productsApi.remove(id, token)
    setItems((list) => list.filter((x) => x.id !== id))
  }

  return (
    <ProductsContext.Provider value={{ items, status, error, reload: load, create, update, remove }}>
      {children}
    </ProductsContext.Provider>
  )
}
