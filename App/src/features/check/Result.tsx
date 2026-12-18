import { CircleHelp, ShieldAlert, ShieldCheck } from 'lucide-react'
import type { Answer } from './api'

export function Result({ answer, example = false }: { answer: Answer; example?: boolean }) {
  const danger = answer.header === 'Небезопасно'
  const clear = answer.header === 'Явных признаков угрозы нет'
  const Icon = danger ? ShieldAlert : clear ? ShieldCheck : CircleHelp
  return (
    <div className={'verdict ' + (danger ? 'danger' : clear ? 'clear' : 'caution')}>
      <span className="caption">{example ? 'Пример проверки' : 'Результат проверки с ИИ'}</span>
      <h3>
        <Icon aria-hidden="true" />
        {answer.header}
      </h3>
      <p>{answer.explanation}</p>
      {!example && <small>ИИ может ошибаться. Проверка не гарантирует безопасность.</small>}
    </div>
  )
}
