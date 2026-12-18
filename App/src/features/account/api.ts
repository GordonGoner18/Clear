import { request } from '../../shared/http'
import { readAnswer } from '../check/api'

type Password = { email: string; password: string }
type TwoStep = { status: boolean; ondate: string | null }
type HistoryRow = { id: number; reqestdate: string; reqesttext: string; responsetext: string }

export const accountApi = {
  async rename(body: Password, name: string) {
    await request('check-password', { body })
    await request('set-new-name', {
      method: 'PATCH',
      body: { email: body.email, name },
      protected: true,
    })
  },
  remove: (body: Password) => request('delete-acount', { method: 'DELETE', body, protected: true }),
  twoStepStatus: (body: Password) =>
    request<TwoStep>('check-password-for-auth', { body, protected: true }),
  sendCode: (email: string) =>
    request('sendletterforauntefication', { body: { email }, protected: true }),
  toggleTwoStep: (email: string, code: string) =>
    request<TwoStep>('check-to-step-auntefication', { body: { email, code }, protected: true }),
  async history(signal: AbortSignal) {
    const rows = await request<HistoryRow[]>('gethistory', { method: 'GET', signal, protected: true })
    return rows
      .map((row) => ({
        id: row.id,
        date: row.reqestdate,
        text: row.reqesttext,
        answer: readAnswer(row.responsetext),
      }))
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
  },
}

export type HistoryItem = Awaited<ReturnType<typeof accountApi.history>>[number]
