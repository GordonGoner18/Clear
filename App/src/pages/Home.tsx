import { ClipboardPaste, ScanSearch, MessageSquareText } from 'lucide-react'
import { CheckForm, type Draft } from '../features/check/CheckForm'
import './home.css'

const steps = [
  {
    Icon: ClipboardPaste,
    title: 'Вставьте текст',
    text: 'Вставьте сообщение целиком. Удалите из него пароли, коды и личные данные.',
  },
  {
    Icon: ScanSearch,
    title: 'Запустите проверку',
    text: 'Войдите в аккаунт и нажмите «Проверить». ИИ изучит текст сообщения и адрес ссылки.',
  },
  {
    Icon: MessageSquareText,
    title: 'Узнайте, как поступить',
    text: 'В ответе вы увидите оценку риска, пояснение и совет для вашей ситуации.',
  },
]

export function Home(props: Draft) {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-content">
            <h1>
              Проверьте ссылку
              <br />
              <span>или сообщение</span>
            </h1>
            <p className="lead">
              «Прозрачно» помогает распознать мошенничество и&nbsp;подсказывает, как поступить.
            </p>
            <CheckForm {...props} />
          </div>
          <img className="hero-art" src="/protection.svg" alt="" width="580" height="540" />
        </div>
      </section>
      <section className="wrap guide">
        <h2>Как это работает</h2>
        <ol className="steps">
          {steps.map(({ Icon, title, text }) => (
            <li key={title}>
              <div className="step-icon">
                <Icon size={28} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
