import type { UserRole } from './types'

/** 로그인 후 역할별 첫 화면. 강사 화면은 아직 없어 로그인 화면에 머묾 */
export function homePath(role: UserRole): string {
  switch (role) {
    case 'STUDENT':
      return '/study'
    case 'ADMIN':
      return '/admin/monitoring'
    case 'INSTRUCTOR':
      return '/login'
  }
}
