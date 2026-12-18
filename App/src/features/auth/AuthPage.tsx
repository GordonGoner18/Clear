import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useSession } from '../../app/session'
import { CodeField, NewPassword, PasswordField, Submit } from '../../shared/Fields'
import { useAction } from '../../shared/useAction'
import { passwordError } from '../../shared/validation'
import { authApi } from './api'

type Pending = { name: string; email: string; password: string; accept: boolean }

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const registration = mode === 'register'
  const { state } = useLocation()
  const navigate = useNavigate()
  const { user, setUser, status } = useSession()
  const [pending, setPending] = useState<Pending | null>(null)
  const { run, setError, busy, error } = useAction()
  const from =
    typeof state?.from === 'string' && /^\/(?:account(?:\/[a-z]+)?)?$/.test(state.from)
      ? state.from
      : '/account'

  if (status === 'loading')
    return (
      <p className="notice" role="status">
        Проверяем вход…
      </p>
    )
  if (user) return <Navigate to={from} replace />

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    void run(async () => {
      if (pending) {
        const code = String(data.get('code')).trim()
        if (registration) {
          await authApi.register(pending, code)
          navigate('/login', {
            replace: true,
            state: { from, message: 'Аккаунт создан. Теперь можно войти.' },
          })
        } else {
          const profile = await authApi.verifyLogin({ email: pending.email, code })
          setUser(profile)
        }
        return
      }
      const email = String(data.get('email')).trim()
      const password = String(data.get('password'))
      const accept = data.has('accept')
      if (registration) {
        const name = String(data.get('name')).trim()
        if (name.length < 2) return setError('Введите имя длиной от 2 до 20 символов.')
        const issue = passwordError(data)
        if (issue) return setError(issue)
        await authApi.sendRegistration(email)
        setPending({ name, email, password, accept })
      } else {
        const result = await authApi.login({ email, password, accept })
        if (result.auntication) setPending({ email, name: '', password: '', accept })
        else if ('email' in result) setUser(result)
        else setError('Не удалось получить данные профиля.')
      }
    })
  }

  return (
    <section className="auth-page">
      <div className="panel auth-card">
        <h1>{pending ? 'Введите код из письма' : registration ? 'Регистрация' : 'Вход в аккаунт'}</h1>
        {!pending && !registration && typeof state?.message === 'string' && (
          <p className="success" role="status">
            {state.message}
          </p>
        )}
        <form className="stack" onSubmit={onSubmit}>
          {pending ? (
            <CodeField email={pending.email} />
          ) : (
            <>
              {registration && (
                <label>
                  Имя
                  <input name="name" autoComplete="name" minLength={2} maxLength={20} required />
                </label>
              )}
              <label>
                Электронная почта
                <input type="email" name="email" autoComplete="username" required />
              </label>
              {registration ? (
                <NewPassword />
              ) : (
                <>
                  <PasswordField />
                  <Link to="/recovery" state={{ from }}>
                    Забыли пароль?
                  </Link>
                </>
              )}
              <label className="consent">
                <input type="checkbox" required name="accept" />
                <span>
                  Принимаю{' '}
                  <Link to="/about#terms" target="_blank" rel="noopener">
                    условия использования
                  </Link>
                </span>
              </label>
            </>
          )}
          <Submit busy={busy} error={error}>
            {pending ? 'Подтвердить' : registration ? 'Получить код' : 'Войти'}
          </Submit>
          {pending && (
            <button
              type="button"
              className="text-button"
              disabled={busy}
              onClick={() => {
                setPending(null)
                setError('')
              }}
            >
              Изменить данные
            </button>
          )}
        </form>
        {!pending && (
          <p>
            {registration ? 'Уже есть аккаунт? ' : 'Впервые здесь? '}
            <Link to={registration ? '/login' : '/register'} state={{ from }}>
              {registration ? 'Войти' : 'Зарегистрироваться'}
            </Link>
          </p>
        )}
      </div>
    </section>
  )
}
