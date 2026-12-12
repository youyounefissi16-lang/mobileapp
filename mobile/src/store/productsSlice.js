import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  createProduct as createProductRequest,
  deleteProduct as deleteProductRequest,
  listProducts,
  updateProduct as updateProductRequest,
} from '../api/products'
import { errorMessage } from '../api/client'
import { normalizeProduct, normalizeProducts } from '../lib/normalizeProduct'
import { logout } from './authSlice'

const initialState = {
  items: [],
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
  refreshing: false,
  mutationStatus: 'idle',
  mutationError: null,
}

export const fetchProducts = createAsyncThunk(
  'products/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return normalizeProducts(await listProducts())
    } catch (error) {
      return rejectWithValue(errorMessage(error))
    }
  }
)

function mutationThunk(type, run) {
  return createAsyncThunk(type, async (arg, { getState, dispatch, rejectWithValue }) => {
    const token = getState().auth.token
    if (!token) return rejectWithValue('Please sign in to manage products.')

    try {
      return await run(arg, token)
    } catch (error) {
      if (error.status === 401) {
        dispatch(logout())
        return rejectWithValue('Your session expired. Please sign in again.')
      }
      return rejectWithValue(errorMessage(error))
    }
  })
}

export const createProduct = mutationThunk('products/create', async (body, token) => {
  return normalizeProduct(await createProductRequest(body, token))
})

export const updateProduct = mutationThunk(
  'products/update',
  async ({ id, body }, token) => {
    return normalizeProduct(await updateProductRequest(id, body, token))
  }
)

export const deleteProduct = mutationThunk('products/delete', async (id, token) => {
  await deleteProductRequest(id, token)
  return id
})

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearMutationError(state) {
      state.mutationError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.error = null
        if (state.items.length > 0) {
          state.refreshing = true
        } else {
          state.status = 'loading'
        }
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
        state.error = null
        state.refreshing = false
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.error = action.payload || 'Failed to load products'
        state.status = state.items.length > 0 ? 'succeeded' : 'failed'
        state.refreshing = false
      })

    const pending = (state) => {
      state.mutationStatus = 'loading'
      state.mutationError = null
    }
    const rejected = (state, action) => {
      state.mutationStatus = 'failed'
      state.mutationError = action.payload || 'Request failed'
    }

    builder
      .addCase(createProduct.pending, pending)
      .addCase(createProduct.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        state.mutationError = null
        if (action.payload) state.items.unshift(action.payload)
      })
      .addCase(createProduct.rejected, rejected)

      .addCase(updateProduct.pending, pending)
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        state.mutationError = null
        const index = state.items.findIndex((product) => product.id === action.payload?.id)
        if (index !== -1) state.items[index] = action.payload
      })
      .addCase(updateProduct.rejected, rejected)

      .addCase(deleteProduct.pending, pending)
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        state.mutationError = null
        state.items = state.items.filter((product) => product.id !== action.payload)
      })
      .addCase(deleteProduct.rejected, rejected)

      .addCase(logout, (state) => {
        state.mutationStatus = 'idle'
        state.mutationError = null
      })
  },
})

export const { clearMutationError } = productsSlice.actions

export const selectProducts = (state) => state.products.items
export const selectProductById = (state, id) =>
  state.products.items.find((product) => product.id === id) ?? null

export default productsSlice.reducer
