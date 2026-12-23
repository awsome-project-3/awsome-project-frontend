import { apiRequest } from '../../api/client'
import type { CourseChapters, CourseProgress, CourseStats, MyEnrollments, SectionContent } from './types'

export function fetchMyEnrollments(signal?: AbortSignal): Promise<MyEnrollments> {
  return apiRequest('/enrollments/me', { signal })
}

export function fetchCourseChapters(courseId: number, signal?: AbortSignal): Promise<CourseChapters> {
  return apiRequest(`/courses/${courseId}/chapters`, { signal })
}

export function fetchSectionContent(sectionId: number, signal?: AbortSignal): Promise<SectionContent> {
  return apiRequest(`/sections/${sectionId}/content`, { signal })
}

export function fetchCourseProgress(courseId: number, signal?: AbortSignal): Promise<CourseProgress> {
  return apiRequest(`/courses/${courseId}/progress`, { signal })
}

/** 진도 보기 화면의 학습 통계(튜터 질문 수, 연속 학습일) */
export function fetchCourseStats(courseId: number, signal?: AbortSignal): Promise<CourseStats> {
  return apiRequest(`/courses/${courseId}/stats`, { signal })
}

/** 섹션 완료 기록. 이미 완료한 섹션이면 기록을 바꾸지 않고 현재 진도 반환 */
export function completeSection(sectionId: number): Promise<CourseProgress> {
  return apiRequest(`/sections/${sectionId}/completion`, { method: 'POST' })
}
