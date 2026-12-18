import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, X } from 'lucide-react'
import { messageOf } from '../../shared/http'
import { Result } from '../check/Result'
import { accountApi, type HistoryItem } from './api'

function Details({ item, close }: { item: HistoryItem; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="detail-title"
      onClose={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close()
      }}
    >
      <div className="panel">
        <button className="icon-btn close" aria-label="Закрыть" onClick={() => ref.current?.close()}>
          <X />
        </button>
        <h2 id="detail-title">Ваш запрос</h2>
        <p>{item.text}</p>
        {item.answer ? <Result answer={item.answer} /> : <p>Не удалось прочитать ответ.</p>}
      </div>
    </dialog>
  )
}

export function History() {
  const [items, setItems] = useState<HistoryItem[] | null>(null)
  const [selected, setSelected] = useState<HistoryItem | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    accountApi
      .history(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setItems(data)
      })
      .catch((reason) => {
        if (!controller.signal.aborted) setError(messageOf(reason))
      })
    return () => controller.abort()
  }, [attempt])

  return (
    <section className="panel">
      <h1>История проверок</h1>
      {error ? (
        <div role="alert">
          <p className="error">{error}</p>
          <button
            className="button"
            onClick={() => {
              setError('')
              setAttempt(attempt + 1)
            }}
          >
            Повторить
          </button>
        </div>
      ) : !items ? (
        <p role="status">Загружаем историю…</p>
      ) : items.length === 0 ? (
        <p>
          У вас пока нет сохранённых проверок. <Link to="/">Начать проверку</Link>
        </p>
      ) : (
        <div className="history-list">
          {items.map((item) => (
            <button key={item.id} onClick={() => setSelected(item)}>
              <span>{item.text}</span>
              <time dateTime={item.date}>{new Date(item.date).toLocaleDateString('ru-RU')}</time>
              <ChevronRight />
            </button>
          ))}
        </div>
      )}
      {selected && <Details item={selected} close={() => setSelected(null)} />}
    </section>
  )
}
