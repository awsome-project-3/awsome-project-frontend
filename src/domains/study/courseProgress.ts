import type { Chapter, CourseChapters, SectionSummary } from './types'

export function allSections(course: CourseChapters): SectionSummary[] {
  return course.chapters.flatMap((chapter) => chapter.sections)
}

export function isChapterCompleted(chapter: Chapter, completed: Set<number>): boolean {
  return chapter.sections.length > 0 && chapter.sections.every((s) => completed.has(s.id))
}

/** 학습 순서상 첫 미완료 섹션(현재 섹션). 모두 완료했으면 null */
export function currentSection(course: CourseChapters, completed: Set<number>): SectionSummary | null {
  return allSections(course).find((s) => !completed.has(s.id)) ?? null
}

/**
 * 열 수 있는 섹션: 완료한 섹션과 현재 섹션. 백엔드 learning 규칙과 같음.
 * 진도를 아직 불러오지 못했으면(completed가 null) 목차 응답의 locked를 따름
 */
export function accessibleSectionIds(course: CourseChapters, completed: Set<number> | null): Set<number> {
  const sections = allSections(course)
  if (completed === null) return new Set(sections.filter((s) => !s.locked).map((s) => s.id))
  const current = currentSection(course, completed)
  return new Set(sections.filter((s) => completed.has(s.id) || s.id === current?.id).map((s) => s.id))
}

export type CourseProgressSummary = {
  completedSections: number
  totalSections: number
  completedChapters: number
  totalChapters: number
  percent: number
}

export function summarizeProgress(course: CourseChapters, completed: Set<number>): CourseProgressSummary {
  const sections = allSections(course)
  const completedSections = sections.filter((s) => completed.has(s.id)).length
  return {
    completedSections,
    totalSections: sections.length,
    completedChapters: course.chapters.filter((c) => isChapterCompleted(c, completed)).length,
    totalChapters: course.chapters.length,
    percent: sections.length ? Math.round((completedSections / sections.length) * 100) : 0,
  }
}

/** 이어서 학습할 섹션: 마지막으로 본 미완료 섹션 → 본문이 있는 첫 미완료 섹션 → 첫 섹션 */
export function resumeSection(
  course: CourseChapters,
  completed: Set<number>,
  lastSectionId: number | null,
): SectionSummary | null {
  const sections = allSections(course)
  const last = sections.find((s) => s.id === lastSectionId)
  if (last && !completed.has(last.id) && last.has_content) return last
  return (
    sections.find((s) => !completed.has(s.id) && s.has_content) ??
    sections.find((s) => s.has_content) ??
    sections[0] ??
    null
  )
}

export function sectionPath(courseId: number, sectionId: number): string {
  return `/study/courses/${courseId}/sections/${sectionId}`
}
