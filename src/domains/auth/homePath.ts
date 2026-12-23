import type { UserRole } from './types'

/** 로그인 후 역할별 첫 화면 */
export function homePath(role: UserRole): string {
  switch (role) {
    case 'STUDENT':
      return '/home'
    case 'ADMIN':
      return '/admin'
    case 'INSTRUCTOR':
      return '/instructor'
  }
}
