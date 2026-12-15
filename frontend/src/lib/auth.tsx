import { createContext, useContext, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api'
import type { Role, User } from './types'

interface AuthCtx {
  user: User | null
  loading: boolean
  refresh: () => Promise<void>
  logout: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const me = useQuery({
    queryKey: ['me'],
    queryFn: async () => (await api<User | undefined>('/api/auth/me')) ?? null,
    staleTime: 60_000,
    retry: false,
  })
  const value: AuthCtx = {
    user: me.data ?? null,
    loading: me.isLoading,
    refresh: async () => { await qc.invalidateQueries({ queryKey: ['me'] }) },
    logout: async () => {
      await api('/api/auth/logout', { method: 'POST' }).catch(() => undefined)
      qc.setQueryData(['me'], null)
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'me' && q.queryKey[0] !== 'doctors' })
    },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth must be used inside AuthProvider')
  return c
}

export function homeFor(role: Role) {
  switch (role) {
    case 'ADMIN':
    case 'RECEPTIONIST': return '/admin'
    case 'DOCTOR': return '/doctor'
    default: return '/dashboard'
  }
}
