// 액세스 토큰 보관. 15분 유효 토큰이라 탭을 닫으면 지워지는 sessionStorage 사용
const TOKEN_KEY = 'awsome.accessToken'

export const AUTH_EXPIRED_EVENT = 'awsome:auth-expired'

export function getAccessToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function setAccessToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearAccessToken(): void {
  sessionStorage.removeItem(TOKEN_KEY)
}
