const base = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

export function messageOf(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : 'Не удалось связаться с сервером. Попробуйте ещё раз.'
}

type Options = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: object
  signal?: AbortSignal
  protected?: boolean
}

export async function request<T = void>(path: string, options: Options = {}): Promise<T> {
  const { method = 'POST', body, signal } = options
  const timeout = AbortSignal.timeout(45000)
  const response = await fetch(base + '/users/' + path, {
    method,
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body && JSON.stringify(body),
  })
  const raw = await response.text()
  let data: unknown = raw || undefined
  if (raw && response.headers.get('content-type')?.includes('json')) {
    try {
      data = JSON.parse(raw)
    } catch {
      throw new ApiError(502, 'Не удалось получить ответ. Попробуйте ещё раз.')
    }
  }

  if (!response.ok) {
    if (response.status === 401 && options.protected) window.dispatchEvent(new Event('session-expired'))
    const detail = data && typeof data === 'object' && 'message' in data ? data.message : null
    const text = Array.isArray(detail) ? detail.join('. ') : detail
    const message =
      response.status < 500 && typeof text === 'string' && text
        ? text
        : 'Сервис временно недоступен. Попробуйте позже.'
    throw new ApiError(response.status, message)
  }
  return data as T
}
