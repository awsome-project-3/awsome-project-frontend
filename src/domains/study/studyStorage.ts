// 백엔드에 수강 목록·마지막 학습 위치 API가 생기기 전까지 쓰는 브라우저 저장소. 섹션 완료는 진도 API 사용.
// 결정 배경은 .github/docs/study/decisions.md 참조

/** 학습하기 홈에 표시할 강의 ID. 수강 목록 API가 없어 환경 변수로 지정 */
export function studyCourseIds(): number[] {
  const raw: string = import.meta.env.VITE_STUDY_COURSE_IDS || '1'
  return raw
    .split(',')
    .map((id: string) => Number(id.trim()))
    .filter((id: number) => Number.isInteger(id) && id > 0)
}

function lastSectionKey(userId: number, courseId: number) {
  return `awsome.study.${userId}.${courseId}.last`
}

export function loadLastSection(userId: number, courseId: number): number | null {
  const value = Number(localStorage.getItem(lastSectionKey(userId, courseId)))
  return Number.isInteger(value) && value > 0 ? value : null
}

export function saveLastSection(userId: number, courseId: number, sectionId: number): void {
  localStorage.setItem(lastSectionKey(userId, courseId), String(sectionId))
}
