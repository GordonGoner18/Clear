import { useCallback, useState } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useOutletContext } from 'react-router-dom'
import { SessionProvider } from './SessionProvider'
import { useSession } from './session'
import { Layout } from './Layout'
import { Home } from '../pages/Home'
import { About, Help, NotFound } from '../pages/Information'
import { AuthPage } from '../features/auth/AuthPage'
import { Recovery } from '../features/auth/Recovery'
import { AccountLayout, Profile } from '../features/account/Account'
import { Security } from '../features/account/Security'
import { History } from '../features/account/History'
import type { User } from '../features/auth/api'

function RequireUser() {
  const { user, status, retry } = useSession()
  const { pathname } = useLocation()
  if (status === 'loading')
    return (
      <p className="notice" role="status">
        Открываем кабинет…
      </p>
    )
  if (status === 'offline')
    return (
      <div className="notice" role="alert">
        <p>Не удалось подключиться к серверу.</p>
        <button className="button" onClick={retry}>
          Повторить
        </button>
      </div>
    )
  if (!user) return <Navigate to="/login" replace state={{ from: pathname }} />
  return <Outlet context={user} />
}

function AccountRecovery() {
  const user = useOutletContext<User>()
  return <Recovery email={user.email} />
}

export function App() {
  // Не записываем текст проверки в адрес страницы или localStorage.
  const [draft, setDraft] = useState('')
  const clearDraft = useCallback(() => setDraft(''), [])
  return (
    <SessionProvider onEnd={clearDraft}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home draft={draft} setDraft={setDraft} />} />
          <Route path="about" element={<About />} />
          <Route path="help" element={<Help />} />
          <Route path="login" element={<AuthPage key="login" mode="login" />} />
          <Route path="register" element={<AuthPage key="register" mode="register" />} />
          <Route path="recovery" element={<Recovery />} />
          <Route path="account" element={<RequireUser />}>
            <Route element={<AccountLayout />}>
              <Route index element={<Profile />} />
              <Route path="security" element={<Security />} />
              <Route path="password" element={<AccountRecovery />} />
              <Route path="history" element={<History />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </SessionProvider>
  )
}
