import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useEndSession } from '../../app/session'
import { useAction } from '../../shared/useAction'
import { CodeField, NewPassword, Submit } from '../../shared/Fields'
import { passwordError } from '../../shared/validation'
import { authApi } from './api'

export function Recovery({ email: accountEmail }: { email?: string }) {
  const [email, setEmail] = useState(accountEmail ?? '')
  const [step, setStep] = useState<'email' | 'code' | 'password'>('email')
  const [code, setCode] = useState('')
  const { run, busy, error, setError } = useAction()
  const endSession = useEndSession()
  const { state } = useLocation()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    void run(async () => {
      if (step === 'email') {
        await authApi.sendRecovery(email.trim())
        setEmail(email.trim())
        setStep('code')
      } else if (step === 'code') {
        const value = String(data.get('code')).trim()
        await authApi.verifyRecovery({ email, code: value })
        setCode(value)
        setStep('password')
      } else {
        const issue = passwordError(data)
        if (issue) return setError(issue)
        await authApi.resetPassword({ email, code, password: String(data.get('password')) })
        endSession('/login', { from: state?.from, message: 'Пароль изменён. Войдите с новым паролем.' })
      }
    })
  }

  return (
    <section className={accountEmail ? '' : 'auth-page'}>
      <div className="panel auth-card">
        <h1>{accountEmail ? 'Смена пароля' : 'Восстановление пароля'}</h1>
        <form className="stack" onSubmit={submit}>
          {step === 'email' && (
            <label>
              Электронная почта
              <input
                type="email"
                autoComplete="email"
                required
                readOnly={!!accountEmail}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
          )}
          {step === 'code' && <CodeField email={email} />}
          {step === 'password' && <NewPassword />}
          <Submit busy={busy} error={error}>
            {step === 'email' ? 'Получить код' : step === 'code' ? 'Проверить код' : 'Сохранить пароль'}
          </Submit>
          {step !== 'email' && (
            <button
              type="button"
              className="text-button"
              disabled={busy}
              onClick={() => {
                setStep('email')
                setCode('')
                setError('')
              }}
            >
              Начать заново
            </button>
          )}
          <Link to={accountEmail ? '/account/security' : '/login'} state={{ from: state?.from }}>
            Назад
          </Link>
        </form>
      </div>
    </section>
  )
}
