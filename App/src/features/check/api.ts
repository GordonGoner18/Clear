import { ApiError, request } from '../../shared/http'

export type Answer = { header: string; explanation: string }

export function readAnswer(value: unknown): Answer | null {
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
    } catch {
      return null
    }
  }
  if (!value || typeof value !== 'object' || !('header' in value) || !('explanation' in value))
    return null
  const { header, explanation } = value
  if (
    typeof header !== 'string' ||
    typeof explanation !== 'string' ||
    !header.trim() ||
    !explanation.trim()
  )
    return null
  return { header, explanation }
}

export async function checkText(text: string, email: string) {
  const response = await request<{ answer: unknown }>('aiqestion', {
    body: { qestion: text, email },
    protected: true,
  })
  const answer = readAnswer(response?.answer)
  if (!answer) throw new ApiError(502, 'Нет ответа от ИИ. Повторите проверку позже.')
  return answer
}
