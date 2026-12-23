// 백엔드에 마지막 학습 위치 API가 생기기 전까지 쓰는 브라우저 저장소. 섹션 완료는 진도 API 사용.
// 결정 배경은 .github/docs/study/decisions.md 참조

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
