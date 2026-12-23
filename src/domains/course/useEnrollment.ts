import { useState } from 'react'
import { ApiError, errorMessage } from '../../api/client'
import type { Enrollment } from '../study/types'
import { useMyEnrollments } from '../study/useMyEnrollments'
import { enrollCourse } from './api'

/** 강의별 수강 상태와 수강 신청 */
export function useEnrollment() {
  const query = useMyEnrollments()
  // 이 화면에서 신청한 강의. 목록을 다시 조회하지 않고 바로 반영
  const [enrolled, setEnrolled] = useState<ReadonlyMap<number, Enrollment['status']>>(new Map())
  const [pendingId, setPendingId] = useState<number | null>(null)
  const [failure, setFailure] = useState<{ courseId: number; message: string } | null>(null)

  function statusOf(courseId: number): Enrollment['status'] | null {
    return enrolled.get(courseId) ?? query.data?.items.find((item) => item.course_id === courseId)?.status ?? null
  }

  async function enroll(courseId: number) {
    setPendingId(courseId)
    setFailure(null)
    try {
      const { status } = await enrollCourse(courseId)
      setEnrolled((current) => new Map(current).set(courseId, status))
    } catch (error) {
      // 다른 탭에서 이미 신청한 경우
      if (error instanceof ApiError && error.code === 'LEARNING_ALREADY_ENROLLED') {
        setEnrolled((current) => new Map(current).set(courseId, 'IN_PROGRESS'))
      } else {
        setFailure({ courseId, message: errorMessage(error) })
      }
    } finally {
      setPendingId(null)
    }
  }

  return { loading: query.status === 'loading', pendingId, failure, statusOf, enroll }
}
