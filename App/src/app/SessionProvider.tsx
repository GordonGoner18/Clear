import { useEffect, useState, type ReactNode } from 'react'
import { SessionContext } from './session'
import { authApi, type User } from '../features/auth/api'
import { ApiError } from '../shared/http'

export function SessionProvider({ children, onEnd }: { children: ReactNode; onEnd: () => void }) {
  const [user, updateUser] = useState<User | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'offline'>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const expire = () => {
      onEnd()
      updateUser(null)
    }
    window.addEventListener('session-expired', expire)
    authApi
      .session(controller.signal)
      .then((profile) => {
        if (controller.signal.aborted) return
        if (!profile?.email) throw new Error('Missing profile')
        updateUser(profile)
        setStatus('ready')
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        setStatus(error instanceof ApiError && error.status === 401 ? 'ready' : 'offline')
      })
    return () => {
      controller.abort()
      window.removeEventListener('session-expired', expire)
    }
  }, [attempt, onEnd])

  function setUser(profile: User | null) {
    if (!profile) onEnd()
    updateUser(profile)
    setStatus('ready')
  }

  function retry() {
    setStatus('loading')
    setAttempt((value) => value + 1)
  }

  return (
    <SessionContext.Provider value={{ user, setUser, status, retry }}>
      {children}
    </SessionContext.Provider>
  )
}
