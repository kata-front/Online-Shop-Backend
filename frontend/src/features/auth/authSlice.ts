import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import type { AuthResponse, User } from '../../types'

interface AuthState {
  token: string | null
  user: User | null
}

const STORAGE_KEY = 'orderflow.auth'

function loadInitialState(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AuthState
      if (parsed?.token && parsed?.user) return parsed
    }
  } catch {
    /* ignore broken storage */
  }
  return { token: null, user: null }
}

const initialState: AuthState = loadInitialState()

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<AuthResponse>) {
      state.token = action.payload.access_token
      state.user = action.payload.user
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ token: state.token, user: state.user }),
      )
    },
    logout(state) {
      state.token = null
      state.user = null
      localStorage.removeItem(STORAGE_KEY)
    },
  },
})

export const { setCredentials, logout } = authSlice.actions
export default authSlice.reducer
