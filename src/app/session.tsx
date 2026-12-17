import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { services } from '@/services'
import type { User } from '@/types'

interface SessionValue {
  user: User | null
  loading: boolean
}

const SessionContext = createContext<SessionValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const { data, isPending } = useQuery({
    queryKey: ['session'],
    queryFn: services.auth.getSession,
    staleTime: Infinity,
  })
  const value = useMemo(() => ({ user: data ?? null, loading: isPending }), [data, isPending])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used inside SessionProvider')
  return ctx
}

/** Call after any change to who is signed in or their role: refreshes every query. */
export function useRefreshSession() {
  const qc = useQueryClient()
  return useCallback(
    async (user: User | null) => {
      qc.setQueryData(['session'], user)
      await qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'session' })
    },
    [qc],
  )
}

/** Runs `action` when signed in, otherwise sends the visitor to login and back to this page. */
export function useRequireAuth() {
  const { user } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  return useCallback(
    (action: () => void) => {
      if (user) return action()
      const back = location.pathname + location.search
      navigate(`/login?redirect=${encodeURIComponent(back)}`)
    },
    [user, navigate, location],
  )
}
