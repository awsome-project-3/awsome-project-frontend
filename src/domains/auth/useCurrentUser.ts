import type { CurrentUser } from './types'

// TODO: 로그인 구현 후 로그인한 사용자 정보로 교체. 헤더 코드는 수정하지 않아도 됨.
const MOCK_USER: CurrentUser = { display_name: '이운영', role: 'ADMIN' }

/** 현재 로그인한 사용자. */
export function useCurrentUser(): CurrentUser {
  return MOCK_USER
}
