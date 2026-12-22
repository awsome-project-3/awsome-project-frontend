export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN'

export interface CurrentUser {
  display_name: string
  role: UserRole
}
