# 학습하기 화면 결정 사항

수강생이 강의 진도를 확인하고 섹션 본문을 읽으며 AI 튜터에게 질문하는 화면의 구조와 결정 기록. 전체 폴더 규칙은 [프론트엔드 아키텍처](../architecture.md), 작성 규칙은 [개발 컨벤션](../conventions.md) 참조.

| 항목 | 내용 |
| --- | --- |
| 대상 역할 | 수강생(`STUDENT`) |
| 코드 위치 | `src/domains/study/` |
| 경로 | `/home` (홈, 대시보드), `/study` (학습하기), `/study/courses/:courseId/sections/:sectionId` (학습 진행) |
| 디자인 | Figma 학습하기 홈 · 학습 진행 시안 |
| 현재 상태 | 홈·학습 진행 UI와 백엔드 API 연결 완료. 수강 신청·AI 문제 출제는 미구현. 모의시험은 [모의시험 결정 사항](../mock-exam/decisions.md) 참조 |
| 관련 도메인 | AI 튜터 패널은 `src/domains/tutor/`. [AI 튜터 결정 사항](../tutor/decisions.md) 참조 |
| 최종 수정 | 2026-12-22 |

## 1. 폴더 구조

```mermaid
flowchart TB
  Home["<b>StudyHomePage.tsx</b><br/>강의 카드 목록"]
  Session["<b>StudySessionPage.tsx</b><br/>목차 · 본문 · 튜터"]

  Home --> Layout["<b>study/layout/</b><br/>StudyLayout<br/>왼쪽 메뉴 · 사용자 표시"]
  Session --> Layout
  Home --> Parts["<b>study/components/</b><br/>CourseCard · ChapterNav<br/>SectionViewer · MarkdownContent"]
  Session --> Parts
  Session --> Tutor["<b>domains/tutor/</b><br/>TutorPanel<br/>(다른 도메인)"]
  Parts --> Hook["<b>useStudyProgress()</b><br/>완료 섹션 · 마지막 위치"]

  Layout --> Site["<b>src/components/layout/</b><br/>SiteLayout<br/>공통 헤더 · 푸터"]
  Parts --> Common["<b>src/components/</b><br/>Button · Tag · ProgressBar<br/>SegmentedControl · MarkdownContent"]
  Hook --> Api["<b>api.ts</b><br/>content · learning API"]
  Api --> Client["<b>src/api/</b><br/>apiRequest() · 토큰 · 오류"]
```

| 위치 | 넣는 것 | 넣지 않는 것 |
| --- | --- | --- |
| `study/` | 페이지, 진도 훅, 진도 계산(`courseProgress.ts`), 브라우저 저장소(`studyStorage.ts`), content·learning API와 타입 | 튜터 코드(`domains/tutor/`) |
| `study/layout/` | 학습자 화면이 쓰는 왼쪽 메뉴, 사용자 이름·로그아웃 | 헤더·푸터 자체 |
| `study/components/` | 강의 카드, 목차, 섹션 본문 | API 호출, 튜터와 함께 쓰는 마크다운 렌더(`src/components/MarkdownContent`) |

### AI 튜터와의 경계

AI 튜터는 다른 팀원 담당이라 `src/domains/tutor/`로 분리. 학습 진행 화면은 `TutorPanel`에 현재 섹션 본문 응답(`SectionContent`)을 `section` prop으로 넘기기만 함. 튜터는 `TutorSection` 필드(`id`, `course_id`, `chapter_id`, `chapter_no`, `chapter_title`, `task`)만 사용하므로 학습하기 타입을 가져오지 않음.

```tsx
<TutorPanel key={section.course_id} userId={user.id} section={section} />
```

### 헤더와 푸터

서비스 공통 `SiteLayout`을 `width="wide"`로 사용. `StudyLayout`은 사용자 이름(`UserProfile`), 로그아웃 버튼, 왼쪽 학습자 메뉴만 추가. 학습 진행 화면은 `activeMenu`를 생략해 왼쪽 메뉴 없이 목차·본문·튜터 3열로 표시.

```tsx
export function StudyHomePage() {
  return <StudyLayout activeMenu="study">{/* 화면 본문 */}</StudyLayout>
}
```

### 학습자 메뉴 구성

`study/layout/studyMenu.ts`에서 관리. `path`가 없는 메뉴는 준비 중으로 표시.

| 순서 | 메뉴 | `activeMenu` | 상태 |
| --- | --- | --- | --- |
| 1 | 홈 | `home` | 구현. 내 정보·진도는 가장 최근에 신청한 강의 기준, 모의시험 카드는 `/exams` 링크, AI 질문 카드는 단원별 최근 결과와 풀이 버튼(`practice/PracticeShortcuts`) |
| 2 | 학습하기 | `study` | 구현 |
| 3 | 진도 보기 | `scores` | 구현. `/progress`, 가장 최근에 신청한 강의 기준. 단원별 진도와 정답률(AI 질문하기 최근 풀이, 최근 모의시험 단원별), AI 질문하기 정답률(완료 단원 누적 답안)·모의시험 최고 점수·튜터 질문 수·연속 학습일(`GET /api/courses/{id}/stats`, `GET /api/exams`), 모의시험 요약 카드(최근·최고 점수, 응시 버튼), 약점 단원과 규칙 기반 학습 제안(최근 모의시험 단원별 정답률 기준, 70% 미만 강조) |
| 4 | AI 질문 | `ai-question` | 구현. `/practice`, [AI가 질문하기 결정 사항](../practice/decisions.md) 참조 |
| 5 | 이의신청 내역 | `appeals` | 구현. `/appeals`, [이의신청 결정 사항](../appeal/decisions.md) 참조 |
| 6 | 모의시험 | `mock-exam` | 구현. `/exams`, [모의시험 결정 사항](../mock-exam/decisions.md) 참조 |
| 7 | 내 정보 | `my-info` | 구현. `/my-info`, 홈의 내 정보 카드와 같은 내용(이름·이메일, 완료 단원·섹션, 남은 학습 시간). `MyInfoSummary` 공용 |

## 2. 데이터 흐름

```mermaid
sequenceDiagram
  actor Student as 수강생
  participant Page as StudySessionPage
  participant Progress as useStudyProgress()
  participant Server as FastAPI

  Student->>Page: 섹션 진입
  Page->>Server: GET /courses/{id}/chapters
  Page->>Server: GET /sections/{id}/content
  Progress->>Server: GET /courses/{id}/progress
  Page->>Student: 목차 · 본문 · 잠금 표시

  Student->>Page: 섹션 완료
  Page->>Progress: markCompleted(sectionId)
  Progress->>Server: POST /sections/{id}/completion
  Server-->>Progress: CourseProgress
  Page->>Student: 다음 섹션으로 이동
```

| 함수 | 파일 | 역할 |
| --- | --- | --- |
| `useMyEnrollments()` | `useMyEnrollments.ts` | 내 수강 목록 조회. 홈과 학습하기에서 사용 |
| `useStudyProgress()` | `useStudyProgress.ts` | 진도 조회, 섹션 완료 기록, 마지막 학습 위치 |
| `accessibleSectionIds()` | `courseProgress.ts` | 열 수 있는 섹션 계산. 백엔드 learning 규칙과 같음 |
| `resumeSection()` | `courseProgress.ts` | 홈 카드에서 이어서 학습할 섹션 선택 |
| `useApiQuery()` | `src/api/useApiQuery.ts` | 조회 API 상태. 키가 바뀌면 이전 요청 취소 |

## 3. 화면 상태

```mermaid
stateDiagram-v2
  [*] --> Loading
  Loading --> Ready: 본문 조회 성공
  Loading --> Locked: 403 CONTENT_SECTION_LOCKED
  Loading --> NotReady: CONTENT_NOT_READY
  Loading --> Failed: 그 밖의 오류
  Ready --> Loading: 다른 섹션으로 이동

  Loading: 불러오는 중 안내
  Ready: 목차 · 본문 표시
  Locked: 오류 + 현재 섹션 링크
  NotReady: 다른 섹션 선택 안내
  Failed: 오류 + 학습 목록 링크
```

- 섹션은 순서대로 학습. 완료한 섹션과 현재 섹션(학습 순서상 첫 미완료 섹션)만 열 수 있고 나머지는 목차에서 🔒 표시 후 비활성. 예시로 3.3 학습 중이면 3.4 이후 잠김. 진도를 불러오기 전에는 목차 응답의 `locked` 사용
- 본문이 없는 섹션(`has_content: false`)은 목차에서 비활성
- 본문 첫 쪽에 섹션 도입 문단과 학습 목표를 함께 표시. 쪽 번호는 `pages` 기준 `n / 전체쪽`
- mermaid 다이어그램은 그림이 있는 쪽을 열 때 `mermaid` 모듈을 지연 로드해 렌더. 실패 시 대체 텍스트 표시
- "섹션 완료 → 다음 섹션"은 서버에 완료가 기록된 뒤 `next_section_id`로 이동. 기록에 실패하면 이동하지 않고 오류 표시. 마지막 섹션이면 "강의 완료" 후 홈으로 이동
- 목차와 튜터 패널은 본문을 스크롤해도 화면에 고정. 1100px 이하에서는 세로로 배치

## 4. 사용 API

모든 학습 API는 `Authorization: Bearer <access_token>` 필요. 401이면 `src/api/client.ts`가 토큰을 지우고 로그인 화면으로 보냄. 학습 API 권한 검사는 백엔드 `require_student`.

| 메서드 | 경로 | 호출 위치 | 용도 |
| --- | --- | --- | --- |
| `GET` | `/api/enrollments/me` | `api.ts` | 홈·학습하기에 표시할 강의 목록(최근 신청 순), 수료 여부 |
| `GET` | `/api/courses/{course_id}/chapters` | `api.ts` | 홈 강의 카드, 목차, 상단 경로 |
| `GET` | `/api/sections/{section_id}/content` | `api.ts` | 섹션 본문. `figures`를 본문 mermaid 블록 순서대로 연결 |
| `GET` | `/api/courses/{course_id}/progress` | `api.ts` | 진도율, 완료 표시, 섹션 잠금 |
| `POST` | `/api/sections/{section_id}/completion` | `api.ts` | 섹션 완료 기록. 응답의 완료 섹션 목록으로 화면 갱신 |

로그인·내 정보·로그아웃(`/api/auth/*`)은 `src/domains/auth/api.ts`, 튜터 API는 `src/domains/tutor/api.ts`에서 호출.

## 5. 결정 사항

| 결정 | 이유 |
| --- | --- |
| content·learning API는 `study/api.ts`에 배치 | 개별 엔드포인트는 도메인 `api.ts` 규칙 |
| AI 튜터는 `domains/tutor/`로 분리 | 다른 팀원 담당. 학습하기 코드를 건드리지 않고 수정할 수 있도록 함 |
| 마크다운·mermaid 렌더는 `src/components/MarkdownContent` | 학습 본문과 튜터 답변이 함께 사용 |
| 표시할 강의는 내 수강 목록 API로 결정 | 수강 신청한 강의만 표시. 강의 ID를 환경 변수로 고정하던 `VITE_STUDY_COURSE_IDS` 삭제 |
| 섹션 완료·진도는 백엔드 진도 API로 DB에 저장 | 기기를 바꿔도 진도 유지. 기존 `localStorage` 완료 기록은 옮기지 않음 |
| 섹션 잠금은 프론트에서도 계산 | 완료 직후 목차를 다시 조회하지 않고 바로 갱신. 최종 판단은 본문 API의 403 |
| 학습 진행 화면은 왼쪽 메뉴 없이 3열 | 목차·본문·튜터를 한 화면에 두기 위함 |
| 액세스 토큰은 `sessionStorage` | 15분 유효 토큰. 탭을 닫으면 삭제 |
| 응답 필드는 `snake_case` | 컨벤션의 합의된 JSON 필드명 규칙 |
| 스타일은 CSS Modules와 `index.css` 색상 변수 사용 | 관리자 화면과 같은 규칙. HEX 직접 입력 금지 |
| 버튼 모양 링크는 `study.module.css`의 `linkPrimary`·`linkOutline` 사용 | 공통 `Button`은 `<button>`만 지원. 페이지 이동은 `Link` 필요 |

### 색상 규칙

| 상황 | 색 |
| --- | --- |
| 주요 버튼 (섹션 완료, 이어하기) | `--color-apricot` |
| AI가 단원 문제 출제 버튼 | `--color-info` 파랑. 준비 중이라 비활성 |
| 진도 링·진도 막대 | `--color-info` |
| 현재 단원·현재 메뉴 배경 | `--color-warm-bg` |
| 완료 섹션 | `--color-success` |
| 잠금·준비 중 | `--color-placeholder` |

## 6. 백엔드 API가 없어 프론트에서 임시 처리

| 필요한 기능 | 임시 처리 | API가 생기면 교체할 위치 |
| --- | --- | --- |
| 마지막 학습 위치 | 브라우저 `localStorage`에 마지막으로 연 섹션 ID 저장 | `useStudyProgress.ts` |
| AI 단원 문제 출제 | 버튼 비활성 | `StudySessionPage.tsx` |


## 7. 로컬 확인

1. 백엔드 실행 시 `AUTH_ENVIRONMENT=development`, `AUTH_JWT_SECRET` 설정 (백엔드 인증 문서 `.github/docs/auth/decisions.md` 참조)
2. 수강생 계정 회원가입 후 해당 사용자를 `enrollments`에 등록
3. `npm run dev` → `http://localhost:5173/login`

## 8. 남은 작업

- [ ] 수강 신청 API(`POST /api/courses/{course_id}/enrollment`) 연결. 전체 강의 목록 API 필요
- [x] 단원 모의시험 화면 연결. 강의를 모두 완료하면 "모의 시험 진행" 버튼으로 `/exams` 이동
- [ ] AI 단원 문제 출제 API 연결
- [ ] 단원·강의 완료 안내 화면 ("단원 학습 완료", "SAA 학습 완료")
- [ ] 학습자 메뉴의 진도 보기·AI 질문·내 정보 화면 연결
- [ ] `StudyLayout` 위치 재검토. 모의시험(`src/domains/mock-exam/`)이 `study/layout/StudyLayout`을 가져다 씀
- [ ] 회원가입 화면
