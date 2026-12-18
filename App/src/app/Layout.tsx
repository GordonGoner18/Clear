import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, UserRound, X } from 'lucide-react'
import { useSession } from './session'
import { saveTheme } from './theme'

const links = [
  { to: '/', label: 'Проверка' },
  { to: '/about', label: 'О сервисе' },
  { to: '/help', label: 'Помощь' },
]

function Header() {
  const [open, setOpen] = useState(false)
  const { user } = useSession()
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')

  function toggleTheme() {
    saveTheme(dark ? 'light' : 'dark')
    setDark(!dark)
  }
  return (
    <header
      className="site-header"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <div className="wrap header-inner">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <img width="38" height="42" src="/favicon.svg" alt="" />
          Прозрачно
        </Link>
        <nav id="navigation" className={open ? 'nav visible' : 'nav'} aria-label="Основное меню">
          {links.map(({ to, label }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="icon-btn theme-toggle"
            aria-label="Тёмная тема"
            aria-pressed={dark}
            title={dark ? 'Включить светлую тему' : 'Включить тёмную тему'}
            onClick={toggleTheme}
          >
            {dark ? <Sun size={21} aria-hidden="true" /> : <Moon size={21} aria-hidden="true" />}
          </button>
          <NavLink
            className="account-link"
            to={user ? '/account' : '/login'}
            onClick={() => setOpen(false)}
          >
            <UserRound size={21} />
            {user ? 'Кабинет' : 'Войти'}
          </NavLink>
          <button
            className="icon-btn menu"
            aria-controls="navigation"
            aria-expanded={open}
            aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

export function Layout() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return (
    <>
      <a className="skip" href="#content">
        Перейти к содержимому
      </a>
      <Header key={pathname} />
      <main id="content" tabIndex={-1}>
        <Outlet />
      </main>
      <footer>
        <div className="wrap footer-inner">
          <span>© Прозрачно</span>
          <Link to="/about">О сервисе</Link>
          <Link to="/help">Частые вопросы</Link>
        </div>
      </footer>
    </>
  )
}
