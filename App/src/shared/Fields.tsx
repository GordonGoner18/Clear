import { useState, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export function PasswordField({
  label = 'Пароль',
  fresh = false,
  name = 'password',
}: {
  label?: string
  fresh?: boolean
  name?: 'password' | 'repeat'
}) {
  const [visible, setVisible] = useState(false)
  return (
    <label>
      {label}
      <span className="password">
        <input
          type={visible ? 'text' : 'password'}
          required
          name={name}
          autoComplete={fresh ? 'new-password' : 'current-password'}
        />
        <button
          type="button"
          className="icon-btn"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
        >
          {visible ? <EyeOff size={21} /> : <Eye size={21} />}
        </button>
      </span>
    </label>
  )
}

export function NewPassword() {
  return (
    <>
      <PasswordField label="Новый пароль" fresh />
      <small>От 8 до 20 символов без пробелов. Добавьте хотя бы одну букву и одну цифру.</small>
      <PasswordField label="Повторите пароль" name="repeat" fresh />
    </>
  )
}

export function CodeField({ email }: { email: string }) {
  return (
    <>
      <p>
        Мы отправили код на <strong>{email}</strong>. Код действует 5 минут.
      </p>
      <label>
        Код из письма
        <input
          name="code"
          autoComplete="one-time-code"
          inputMode="numeric"
          pattern="[0-9]{1,6}"
          maxLength={6}
          required
        />
      </label>
    </>
  )
}

export function Submit({
  busy,
  error,
  children,
}: {
  busy: boolean
  error: string
  children: ReactNode
}) {
  return (
    <>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button className="button" disabled={busy}>
        {busy ? 'Подождите…' : children}
      </button>
    </>
  )
}
