import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit'
import { FLAT_SHIPPING, FREE_SHIPPING_THRESHOLD } from '../lib/format'
import { readJson, STORAGE_KEYS } from '../lib/storage'

const MAX_QTY = 10

const initialState = {
  items: {}, // productId -> quantity
  hydrated: false,
}

export const hydrateCart = createAsyncThunk('cart/hydrate', async () => {
  const saved = await readJson(STORAGE_KEYS.cart, {})
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {}
  const clean = {}
  for (const [id, qty] of Object.entries(saved)) {
    const quantity = Math.min(MAX_QTY, Math.max(0, Math.floor(Number(qty) || 0)))
    if (id && quantity > 0) clean[id] = quantity
  }
  return clean
})

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action) {
      const id = action.payload
      if (!id) return
      state.items[id] = Math.min(MAX_QTY, (state.items[id] || 0) + 1)
    },
    removeItem(state, action) {
      delete state.items[action.payload]
    },
    setQty(state, action) {
      const { id, qty } = action.payload || {}
      if (!id) return
      const quantity = Math.max(0, Math.min(MAX_QTY, Math.floor(Number(qty) || 0)))
      if (quantity <= 0) delete state.items[id]
      else state.items[id] = quantity
    },
    clearCart(state) {
      state.items = {}
    },
  },
  extraReducers: (builder) => {
    builder.addCase(hydrateCart.fulfilled, (state, action) => {
      state.items = action.payload
      state.hydrated = true
    })
    builder.addCase(hydrateCart.rejected, (state) => {
      state.hydrated = true
    })
  },
})

export const { addItem, removeItem, setQty, clearCart } = cartSlice.actions

const selectCartMap = (state) => state.cart.items
const selectProductList = (state) => state.products.items

export const selectCartCount = createSelector([selectCartMap], (items) =>
  Object.values(items).reduce((sum, qty) => sum + qty, 0)
)

export const selectCartLines = createSelector(
  [selectCartMap, selectProductList],
  (items, products) => {
    const byId = new Map(products.map((product) => [product.id, product]))
    return Object.entries(items)
      .map(([id, qty]) => ({ product: byId.get(id), qty }))
      .filter((line) => line.product)
  }
)

export const selectCartSubtotal = createSelector([selectCartLines], (lines) =>
  lines.reduce((sum, line) => sum + line.product.price * line.qty, 0)
)

export const selectCartShipping = createSelector([selectCartSubtotal], (subtotal) => {
  if (subtotal <= 0 || subtotal >= FREE_SHIPPING_THRESHOLD) return 0
  return FLAT_SHIPPING
})

export const selectCartTotal = createSelector(
  [selectCartSubtotal, selectCartShipping],
  (subtotal, shipping) => subtotal + shipping
)

export const selectCartRawCount = createSelector([selectCartMap], (items) =>
  Object.keys(items).length
)

export default cartSlice.reducer
