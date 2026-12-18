import { useState, type FormEvent } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useEndSession } from '../../app/session'
import { PasswordField, CodeField, Submit } from '../../shared/Fields'
import { useAction } from '../../shared/useAction'
import type { User } from '../auth/api'
import { accountApi } from './api'

type Step = 'menu' | 'password' | 'confirm' | 'code' | 'delete'

export function Security() {
  const { email } = useOutletContext<User>()
  const endSession = useEndSession()
  const [step, setStep] = useState<Step>('menu')
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const { run, busy, error, setError } = useAction()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const password = String(data.get('password'))
    void run(async () => {
      switch (step) {
        case 'password': {
          const info = await accountApi.twoStepStatus({ email, password })
          setEnabled(info.status)
          setStep('confirm')
          break
        }
        case 'confirm':
          await accountApi.sendCode(email)
          setStep('code')
          break
        case 'code': {
          const info = await accountApi.toggleTwoStep(email, String(data.get('code')))
          setEnabled(info.status)
          setStep('menu')
          break
        }
        case 'delete':
          await accountApi.remove({ email, password })
          endSession('/')
      }
    })
  }

  return (
    <section className="panel">
      <h1>Безопасность</h1>
      {step === 'menu' ? (
        <div className="settings">
          <Link to="/account/password">
            Сменить пароль <ChevronRight />
          </Link>
          <button onClick={() => setStep('password')}>
            Двухэтапная проверка <ChevronRight />
          </button>
          {enabled !== null && <p role="status">Проверка {enabled ? 'включена' : 'выключена'}</p>}
          <button className="remove" onClick={() => setStep('delete')}>
            Удалить аккаунт <ChevronRight />
          </button>
        </div>
      ) : (
        <form className="stack" onSubmit={submit}>
          <h2>{step === 'delete' ? 'Удалить аккаунт?' : 'Двухэтапная проверка'}</h2>
          {step === 'delete' && (
            <p>Вы потеряете доступ к аккаунту и истории. Отменить удаление нельзя.</p>
          )}
          {step === 'password' && <p>Введите пароль, чтобы посмотреть или изменить настройки входа.</p>}
          {(step === 'password' || step === 'delete') && <PasswordField />}
          {step === 'confirm' && (
            <p>
              Сейчас проверка {enabled ? 'включена' : 'выключена'}. Подтвердите изменение кодом из
              письма.
            </p>
          )}
          {step === 'code' && <CodeField email={email} />}
          {step === 'delete' && (
            <label className="consent">
              <input type="checkbox" required />
              Подтверждаю удаление аккаунта
            </label>
          )}
          <Submit error={error} busy={busy}>
            {step === 'delete'
              ? 'Удалить навсегда'
              : step === 'confirm'
                ? enabled
                  ? 'Отключить проверку'
                  : 'Включить проверку'
                : 'Подтвердить'}
          </Submit>
          <button
            className="text-button"
            type="button"
            disabled={busy}
            onClick={() => {
              setStep('menu')
              setError('')
            }}
          >
            Отмена
          </button>
        </form>
      )}
    </section>
  )
}
