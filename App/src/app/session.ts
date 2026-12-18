import { createContext, startTransition, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import type { User } from '../features/auth/api'

type Session = {
  user: User | null
  status: 'loading' | 'ready' | 'offline'
  setUser: (user: User | null) => void
  retry: () => void
}

export const SessionContext = createContext<Session | null>(null)

export function useSession() {
  const session = useContext(SessionContext)
  if (!session) throw new Error('SessionProvider is missing')
  return session
}

// Очистка сессии и переход должны попасть в один рендер, иначе RequireUser отправит на /login.
export function useEndSession() {
  const { setUser } = useSession()
  const navigate = useNavigate()
  return (to: '/' | '/login', state?: { message: string; from?: string }) => {
    startTransition(() => {
      setUser(null)
      navigate(to, { replace: true, state })
    })
  }
}
