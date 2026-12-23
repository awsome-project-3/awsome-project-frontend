export type AdminMenuKey =
  | 'operations'
  | 'users'
  | 'contents'
  | 'harness-rules'
  | 'audit-logs'
  | 'monitoring'
  | 'yolo'
  | 'inference-gateway'

interface AdminMenuItem {
  key: AdminMenuKey
  label: string
  /** 화면이 구현된 메뉴만 경로를 지정. 없으면 '준비 중'으로 표시. */
  path?: string
}

export const ADMIN_MENU: readonly AdminMenuItem[] = [
  // 관리자 로그인 후 첫 화면. 모델·비용 설정과 모델 비교·트레이스를 포함할 예정.
  { key: 'operations', label: '운영', path: '/admin' },
  { key: 'users', label: '사용자·권한 관리' },
  { key: 'contents', label: '콘텐츠 관리', path: '/admin/question-corrections' },
  { key: 'harness-rules', label: '하네스 규칙', path: '/admin/harness-rules' },
  { key: 'audit-logs', label: '감사 로그', path: '/admin/audit-logs' },
  { key: 'monitoring', label: '시스템 상태', path: '/admin/monitoring' },
  { key: 'yolo', label: '비전 관제', path: '/admin/yolo' },
  { key: 'inference-gateway', label: '추론 게이트웨이' },
]
