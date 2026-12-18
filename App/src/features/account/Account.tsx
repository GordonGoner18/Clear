import { useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, useOutletContext } from 'react-router-dom'
import { History, LockKeyhole, LogOut, Search, UserRound } from 'lucide-react'
import { useSession, useEndSession } from '../../app/session'
import { PasswordField, Submit } from '../../shared/Fields'
import { useAction } from '../../shared/useAction'
import { authApi, type User } from '../auth/api'
import { accountApi } from './api'
import './account.css'

const sections = [
  {
    to: '/account',
    label: 'Личные данные',
    Icon: UserRound,
    keywords: 'профиль имя почта email регистрация',
  },
  {
    to: '/account/history',
    label: 'История проверок',
    Icon: History,
    keywords: 'запросы ответы сообщения ссылки',
  },
  {
    to: '/account/security',
    label: 'Безопасность',
    Icon: LockKeyhole,
    keywords: 'двухэтапная проверка вход защита удалить аккаунт',
  },
]
const searchItems = [
  ...sections,
  { to: '/account/password', label: 'Смена пароля', keywords: 'пароль восстановление изменить' },
]

export function AccountLayout() {
  const endSession = useEndSession()
  const profile = useOutletContext<User>()
  const { busy, run, error } = useAction()
  const [query, setQuery] = useState('')
  const results = searchItems.filter((item) =>
    (item.label + ' ' + item.keywords).toLowerCase().includes(query.trim().toLowerCase()),
  )

  function logout() {
    void run(async () => {
      await authApi.logout()
      endSession('/')
    })
  }
  return (
    <div className="wrap account">
      <aside className="panel sidebar">
        <h2>Личный кабинет</h2>
        <label className="search">
          <Search size={20} />
          <input
            aria-label="Поиск по кабинету"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Найти раздел"
          />
        </label>
        <nav aria-label="Личный кабинет">
          {query.trim() ? (
            results.length ? (
              results.map((item) => (
                <Link to={item.to} key={item.to} onClick={() => setQuery('')}>
                  {item.label}
                </Link>
              ))
            ) : (
              <p>Ничего не найдено</p>
            )
          ) : (
            sections.map(({ to, label, Icon }) => (
              <NavLink key={to} to={to} end>
                <Icon size={21} />
                {label}
              </NavLink>
            ))
          )}
        </nav>
        <button className="text-button" onClick={logout} disabled={busy}>
          <LogOut size={20} />
          Выйти
        </button>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </aside>
      <Outlet context={profile} />
    </div>
  )
}

export function Profile() {
  const user = useOutletContext<User>()
  const { setUser } = useSession()
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const { run, setError, busy, error } = useAction()

  function rename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name')).trim()
    if (name.length < 2) return setError('Введите не менее двух символов.')
    void run(async () => {
      await accountApi.rename({ email: user.email, password: String(data.get('password')) }, name)
      setUser({ ...user, name })
      setEditing(false)
      setSaved(true)
    })
  }

  return (
    <section className="panel">
      <h1>Личные данные</h1>
      <dl>
        <dt>Имя</dt>
        <dd>{user.name}</dd>
        <dt>Электронная почта</dt>
        <dd>{user.email}</dd>
        <dt>Дата регистрации</dt>
        <dd>{user.regdate ? new Date(user.regdate).toLocaleDateString('ru-RU') : 'Не указана'}</dd>
      </dl>
      {saved && (
        <p className="success" role="status">
          Имя изменено
        </p>
      )}
      {editing ? (
        <form className="stack" onSubmit={rename}>
          <label>
            Новое имя
            <input defaultValue={user.name} required minLength={2} maxLength={20} name="name" />
          </label>
          <PasswordField />
          <Submit busy={busy} error={error}>
            Сохранить имя
          </Submit>
          <button
            type="button"
            className="text-button"
            disabled={busy}
            onClick={() => setEditing(false)}
          >
            Отмена
          </button>
        </form>
      ) : (
        <button
          className="button"
          onClick={() => {
            setEditing(true)
            setSaved(false)
            setError('')
          }}
        >
          Изменить имя
        </button>
      )}
    </section>
  )
}
