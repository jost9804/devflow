import { create } from 'zustand'
import type { User } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  setAuth: (user: User, token: string) => void
  logout: () => void
}

const storedUser = localStorage.getItem('sb_user')
const storedToken = localStorage.getItem('sb_token')

export const useAuthStore = create<AuthState>(set => ({
  user: storedUser ? JSON.parse(storedUser) : null,
  token: storedToken || null,
  setAuth: (user, token) => {
    localStorage.setItem('sb_user', JSON.stringify(user))
    localStorage.setItem('sb_token', token)
    set({ user, token })
  },
  logout: () => {
    localStorage.removeItem('sb_user')
    localStorage.removeItem('sb_token')
    set({ user: null, token: null })
  },
}))
