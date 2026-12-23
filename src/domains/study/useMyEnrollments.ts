import { useApiQuery } from '../../api/useApiQuery'
import { useCurrentUser } from '../auth/useCurrentUser'
import { fetchMyEnrollments } from './api'

/** 로그인한 수강생의 수강 목록. 최근 신청 순 */
export function useMyEnrollments() {
  const user = useCurrentUser()
  return useApiQuery(`enrollments:${user.id}`, fetchMyEnrollments)
}
