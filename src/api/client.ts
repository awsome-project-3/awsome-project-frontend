import { AUTH_EXPIRED_EVENT, clearAccessToken, getAccessToken } from './token'

/** 백엔드 공통 오류 응답 `{ code, message, detail? }` */
export type ApiErrorBody = {
  code: string
  message: string
  detail?: unknown
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly detail?: unknown

  constructor(status: number, body: ApiErrorBody) {
    super(body.message)
    this.name = 'ApiError'
    this.status = status
    this.code = body.code
    this.detail = body.detail
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
  /** 토큰 없이 호출하는 공개 API(로그인 등) */
  public?: boolean
}

const FALLBACK_MESSAGE = '요청을 처리하지 못했습니다. 잠시 후 다시 시도하세요.'

async function readErrorBody(response: Response): Promise<ApiErrorBody> {
  try {
    const data: unknown = await response.json()
    if (data && typeof data === 'object' && 'code' in data && 'message' in data) {
      return data as ApiErrorBody
    }
  } catch {
    // JSON이 아닌 오류 응답(프록시 오류 등)
  }
  return { code: `HTTP_${response.status}`, message: FALLBACK_MESSAGE }
}

/** `/api/...` 상대 경로로 FastAPI 호출. 로그인 토큰을 Bearer 헤더로 첨부 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'

  const token = options.public ? null : getAccessToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, { code: 'NETWORK_ERROR', message: '서버에 연결할 수 없습니다.' })
  }

  if (!response.ok) {
    const body = await readErrorBody(response)
    // 보호 API의 토큰 누락·만료·폐기. 로그인 화면으로 돌려보냄
    if (response.status === 401 && !options.public) {
      clearAccessToken()
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
    }
    throw new ApiError(response.status, body)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  return FALLBACK_MESSAGE
}
