import { ApiError, request } from '../../shared/http'

export type User = { name: string; email: string; regdate: string | null }
type Credentials = { email: string; password: string; accept: boolean }
type LoginResult = (User & { auntication: null }) | { auntication: string }
type Code = { email: string; code: string }

export const authApi = {
  session: (signal?: AbortSignal) => request<User>('auntification', { signal }),
  login: (body: Credentials) => request<LoginResult>('login', { body }),
  verifyLogin: (body: Code) => request<User>('checkcodefortosteps', { body }),
  logout: () => request('logout', { protected: true }),
  sendRegistration: (email: string) => request('send-reg-code', { body: { email } }),
  async register(body: Credentials & { name: string }, code: string) {
    await request('reg', { body: { ...body, code } })
  },
  sendRecovery: (email: string) => request('Recovery-Password', { body: { email } }),
  async verifyRecovery(body: Code) {
    const result = await request<string>('Recovery-Password-code', { body })
    if (result !== 'success') throw new ApiError(400, 'Неверный код. Проверьте письмо.')
  },
  async resetPassword(body: Code & { password: string }) {
    const result = await request<string>('new-password', { method: 'PATCH', body })
    if (result !== 'success') throw new ApiError(400, 'Срок действия кода истёк. Запросите новый код.')
  },
}
