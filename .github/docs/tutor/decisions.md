# AI 튜터 결정 사항

학습 진행 화면 오른쪽에서 수강생이 지금 보는 섹션에 대해 질문하는 AI 튜터 패널의 구조와 결정 기록. 전체 폴더 규칙은 [프론트엔드 아키텍처](../architecture.md), 작성 규칙은 [개발 컨벤션](../conventions.md) 참조.

| 항목 | 내용 |
| --- | --- |
| 대상 역할 | 수강생(`STUDENT`) |
| 코드 위치 | `src/domains/tutor/` |
| 표시 위치 | 학습 진행 화면 `/study/courses/:courseId/sections/:sectionId`의 오른쪽 열 |
| 현재 상태 | 질문·답변·대화 복원·차단 신고 UI와 백엔드 API 연결 완료 |
| 최종 수정 | 2026-12-22 |

## 1. 폴더 구조

```mermaid
flowchart TB
  Session["<b>study/StudySessionPage</b><br/>(학습하기 도메인)"] --> Panel["<b>TutorPanel.tsx</b><br/>패널 화면"]
  Panel --> Report["<b>BlockReportForm.tsx</b><br/>차단 신고"]
  Panel --> Hook["<b>useTutorConversation()</b><br/>대화 생성 · 복원 · 전송"]
  Panel --> Markdown["<b>src/components/</b><br/>MarkdownContent · Button"]
  Hook --> Storage["<b>tutorStorage.ts</b><br/>강의별 대화 ID"]
  Hook --> Api["<b>api.ts</b><br/>tutor · harness API"]
  Report --> Api
  Api --> Client["<b>src/api/</b><br/>apiRequest()"]
```

| 파일 | 역할 |
| --- | --- |
| `TutorPanel.tsx` | 패널 화면. 질문 입력, 메시지 목록, 예시 상황 재설명 버튼 |
| `BlockReportForm.tsx` | 차단된 답변 신고 |
| `useTutorConversation.ts` | 대화 생성·복원, 질문 전송, 실패 시 질문 되돌림 |
| `tutorStorage.ts` | 강의별 대화 ID를 `localStorage`에 보관 |
| `api.ts` · `types.ts` | tutor·harness API 호출과 요청·응답 타입 |
| `tutor.module.css` | 패널 스타일 |

### 학습하기와의 경계

학습하기 화면은 아래처럼 패널을 배치하고 현재 섹션을 넘기기만 함. 튜터는 학습하기 도메인 파일을 가져오지 않음.

```tsx
<TutorPanel key={section.course_id} userId={user.id} section={section} />
```

| prop | 내용 |
| --- | --- |
| `userId` | 로그인한 사용자 ID. 대화 ID 저장 키에 사용 |
| `section` | `TutorSection`: `id`, `course_id`, `chapter_id`, `chapter_no`, `chapter_title`, `task`. 학습하기의 섹션 본문 응답을 그대로 전달 |

- `key={section.course_id}`: 강의가 바뀌면 패널을 새로 만들어 다른 강의 대화가 섞이지 않게 함
- `TutorSection` 필드를 바꾸면 학습하기 담당자와 함께 확인

## 2. 데이터 흐름

```mermaid
sequenceDiagram
  actor Student as 수강생
  participant Panel as TutorPanel
  participant Hook as useTutorConversation()
  participant Server as FastAPI

  Panel->>Hook: 패널 표시
  Hook->>Server: GET /tutor-conversations/{id}/messages (저장한 대화 ID가 있을 때)
  Student->>Panel: 질문 입력
  Panel->>Hook: send(content, chapter_id, section_id)
  Hook->>Server: POST /tutor-conversations (첫 질문일 때)
  Hook->>Server: POST /tutor-conversations/{id}/messages
  Server-->>Hook: TutorAnswer
  Hook->>Panel: 답변 또는 차단 안내
  Student->>Panel: 차단 신고
  Panel->>Server: POST /block-reports
```

## 3. 화면 동작

- 질문은 Enter 전송, Shift+Enter 줄바꿈, 최대 2,000자
- 답변 실패 시 서버도 질문을 저장하지 않으므로 화면에서도 질문을 지우고 입력창에 되돌림
- 질문 범위는 현재 보고 있는 섹션(`chapter_id`, `section_id`). 패널 상단에 검색 범위 표시
- 저장한 대화가 삭제됐거나 다른 계정 것이면(404·403) 새 대화를 만들어 1회 재시도
- 차단된 답변(`harness_result: BLOCKED`)은 `harness_event_id`로 신고. 이미 신고했으면(409) 접수 완료로 표시
- 패널은 본문을 스크롤해도 화면에 고정. 1100px 이하에서는 본문 아래에 배치

## 4. 사용 API

| 메서드 | 경로 | 용도 |
| --- | --- | --- |
| `POST` | `/api/tutor-conversations` | 강의별 첫 질문 시 대화 생성 |
| `POST` | `/api/tutor-conversations/{id}/messages` | 질문 전송 |
| `GET` | `/api/tutor-conversations/{id}/messages` | 대화 기록 복원 |
| `POST` | `/api/block-reports` | 차단 신고 |

## 5. 결정 사항

| 결정 | 이유 |
| --- | --- |
| `src/domains/tutor/`로 분리 | 담당자가 다름. 학습하기 코드와 독립적으로 수정 |
| 섹션 정보는 `TutorSection` 구조로만 받음 | 학습하기 타입에 의존하지 않기 위함 |
| 답변 마크다운은 `src/components/MarkdownContent` 사용 | 학습 본문과 같은 렌더 |
| 스타일은 CSS Modules와 `index.css` 색상 변수 사용 | 공통 규칙. HEX 직접 입력 금지 |

### 색상 규칙

| 상황 | 색 |
| --- | --- |
| 수강생 질문 말풍선 | `--color-navy` 배경, `--color-white` 글자 |
| 튜터 답변 말풍선 | `--color-surface` |
| 차단된 답변 | `--color-error` 테두리 |
| 검색 범위 안내 | `--color-warm-bg` 배경, `--color-warning` 글자 |
| 전송 버튼 | `--color-apricot` (`Button` primary) |

## 6. 백엔드 API가 없어 프론트에서 임시 처리

| 필요한 기능 | 임시 처리 | API가 생기면 교체할 위치 |
| --- | --- | --- |
| 대화 목록 | 강의별 대화 ID를 `localStorage`에 저장 | `tutorStorage.ts`, `useTutorConversation.ts` |

- 대화 기록 조회 응답에는 `harness_event_id`가 없어 차단 신고는 방금 받은 차단 답변에서만 가능

## 7. 남은 작업

- [ ] 백엔드 `model_settings`에 TUTOR·JUDGE 모델 설정 후 답변 동작 확인
- [ ] 대화 목록 API 연결 후 `tutorStorage.ts` 삭제
- [ ] 대화 기록 조회 응답에 `harness_event_id` 추가 여부 백엔드와 합의
