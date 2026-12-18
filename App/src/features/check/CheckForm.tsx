import { useEffect, useRef, useState } from 'react'
import { Clipboard, ScanLine, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSession } from '../../app/session'
import { useAction } from '../../shared/useAction'
import { checkText, type Answer } from './api'
import { examples } from './examples'
import { TopNotice } from '../../shared/TopNotice'
import { Result } from './Result'

export type Draft = { draft: string; setDraft: (value: string) => void }

export function CheckForm({ draft, setDraft }: Draft) {
  const { user, status } = useSession()
  const field = useRef<HTMLTextAreaElement>(null)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [example, setExample] = useState(false)
  const [signIn, setSignIn] = useState(false)
  const { busy, run, error, setError } = useAction()

  const feedback = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (answer || error) feedback.current?.scrollIntoView({ block: 'nearest' })
  }, [answer, error])

  function edit(value: string) {
    setDraft(value)
    setError('')
    setAnswer(null)
    setExample(false)
    setSignIn(false)
  }

  async function paste() {
    try {
      edit(await navigator.clipboard.readText())
    } catch {
      setError('Не удалось вставить текст автоматически. Нажмите и удерживайте поле или щёлкните по нему правой кнопкой мыши, затем выберите «Вставить».')
    }
    field.current?.focus()
  }

  function submit() {
    const text = draft.trim()
    if (!text) {
      field.current?.focus()
      return setError('Вставьте ссылку или введите текст сообщения.')
    }
    if (text.length > 4000) return setError('Сократите текст до 4000 символов.')
    if (!user) {
      setError('')
      setSignIn(true)
      return
    }
    setAnswer(null)
    setExample(false)
    void run(async () => setAnswer(await checkText(text, user.email)))
  }

  return (
    <>
      <form
        className="checker"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <label className="sr-only" htmlFor="question">
          Ссылка или сообщение для проверки
        </label>
        <textarea
          id="question"
          ref={field}
          rows={2}
          placeholder="Вставьте ссылку или текст сообщения…"
          disabled={busy}
          value={draft}
          onChange={(event) => edit(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              submit()
            }
          }}
        />
        <div className="actions">
          {draft ? (
            <button
              type="button"
              className="text-button"
              disabled={busy}
              onClick={() => {
                edit('')
                field.current?.focus()
              }}
            >
              <X size={20} />
              Очистить
            </button>
          ) : (
            <button type="button" className="text-button" onClick={paste}>
              <Clipboard size={20} />
              Вставить
            </button>
          )}
          <button className="button check-button" disabled={busy || status === 'loading'}>
            <ScanLine size={23} />
            {busy ? 'Проверяем…' : 'Проверить'}
          </button>
        </div>
      </form>
      {draft && !example && (
        <small className="check-hint">
          Перед отправкой удалите личные данные, пароли и коды из СМС.
        </small>
      )}
      <div className="examples">
        <span>Примеры</span>
        {examples.map((item) => (
          <button
            key={item.title}
            disabled={busy}
            onClick={() => {
              edit(item.text)
              setExample(true)
              setAnswer(item.answer)
            }}
          >
            {item.title}
          </button>
        ))}
      </div>
      <div ref={feedback} className="feedback" aria-live="polite">
        {error && <p className="error">{error}</p>}
        {answer && <Result answer={answer} example={example} />}
      </div>
      {signIn && !user && (
        <TopNotice onDismiss={() => setSignIn(false)}>
          <div className="prompt">
            <p>Чтобы проверить сообщение или ссылку, войдите в аккаунт. Введённый текст останется в поле.</p>
            <Link className="button" to="/login" state={{ from: '/' }}>
              Войти и продолжить
            </Link>
          </div>
        </TopNotice>
      )}
    </>
  )
}
