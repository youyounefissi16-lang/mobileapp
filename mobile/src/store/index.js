import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit'
import authReducer, { loginUser, logout, registerUser } from './authSlice'
import productsReducer from './productsSlice'
import cartReducer, { addItem, clearCart, removeItem, setQty } from './cartSlice'
import { removeKey, STORAGE_KEYS, writeJson } from '../lib/storage'

const persistence = createListenerMiddleware()

persistence.startListening({
  matcher: isAnyOf(loginUser.fulfilled, registerUser.fulfilled),
  effect: async (action) => {
    if (action.payload?.token) {
      await writeJson(STORAGE_KEYS.auth, {
        token: action.payload.token,
        user: action.payload.user ?? null,
      })
    }
  },
})

persistence.startListening({
  actionCreator: logout,
  effect: async () => {
    await removeKey(STORAGE_KEYS.auth)
  },
})

persistence.startListening({
  matcher: isAnyOf(addItem, removeItem, setQty, clearCart),
  effect: async (_action, listenerApi) => {
    const state = listenerApi.getState()
    if (state.cart.hydrated) {
      await writeJson(STORAGE_KEYS.cart, state.cart.items)
    }
  },
})

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productsReducer,
    cart: cartReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).prepend(persistence.middleware),
})

export default store
