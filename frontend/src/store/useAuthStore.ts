import { create } from 'zustand'
import { apiFetch, getToken, setToken } from '@/lib/api'

export interface AuthUser {
  id: string
  email: string
  name: string
}

interface AuthState {
  token: string | null
  user: AuthUser | null
  initialized: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  loadMe: () => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: getToken(),
  user: null,
  initialized: false,

  login: async (email, password) => {
    const data = await apiFetch<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setToken(data.token)
    set({ token: data.token, user: data.user, initialized: true })
  },

  register: async (name, email, password) => {
    const data = await apiFetch<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    })
    setToken(data.token)
    set({ token: data.token, user: data.user, initialized: true })
  },

  loadMe: async () => {
    const token = getToken()
    if (!token) {
      set({ initialized: true, user: null })
      return
    }
    try {
      const user = await apiFetch<AuthUser>('/api/auth/me')
      set({ user, initialized: true })
    } catch {
      set({ token: null, user: null, initialized: true })
    }
  },

  logout: () => {
    setToken(null)
    set({ token: null, user: null })
  },
}))
