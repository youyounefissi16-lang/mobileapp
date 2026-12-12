import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { login as loginRequest, register as registerRequest } from '../api/auth'
import { errorMessage } from '../api/client'
import { readJson, STORAGE_KEYS } from '../lib/storage'

const initialState = {
  token: null,
  user: null,
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
  hydrated: false,
}

export const restoreSession = createAsyncThunk('auth/restoreSession', async () => {
  const saved = await readJson(STORAGE_KEYS.auth, null)
  if (saved && saved.token && saved.user) return saved
  return null
})

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      return await loginRequest(credentials)
    } catch (error) {
      return rejectWithValue(errorMessage(error))
    }
  }
)

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const data = await registerRequest(payload)
      if (data?.token) return data
      // Compatibility with a backend that only returns the created user.
      return await loginRequest({ email: payload.email, password: payload.password })
    } catch (error) {
      return rejectWithValue(errorMessage(error))
    }
  }
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = null
      state.user = null
      state.status = 'idle'
      state.error = null
      state.hydrated = true
    },
    clearAuthError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.status = 'loading'
      state.error = null
    }
    const fulfilled = (state, action) => {
      state.status = 'succeeded'
      state.token = action.payload.token
      state.user = action.payload.user ?? null
      state.error = null
      state.hydrated = true
    }
    const rejected = (state, action) => {
      state.status = 'failed'
      state.error = action.payload || 'Authentication failed'
      state.hydrated = true
    }

    builder
      .addCase(restoreSession.pending, (state) => {
        state.hydrated = false
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.token = action.payload?.token ?? null
        state.user = action.payload?.user ?? null
        state.hydrated = true
      })
      .addCase(restoreSession.rejected, (state) => {
        state.token = null
        state.user = null
        state.hydrated = true
      })
      .addCase(loginUser.pending, pending)
      .addCase(loginUser.fulfilled, fulfilled)
      .addCase(loginUser.rejected, rejected)
      .addCase(registerUser.pending, pending)
      .addCase(registerUser.fulfilled, fulfilled)
      .addCase(registerUser.rejected, rejected)
  },
})

export const { logout, clearAuthError } = authSlice.actions

export const selectAuth = (state) => state.auth
export const selectIsSignedIn = (state) => Boolean(state.auth.token)

export default authSlice.reducer
