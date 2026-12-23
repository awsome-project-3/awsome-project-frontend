# 강의 전체 조회 화면 결정 사항

로그인한 수강생이 전체 강의를 보고 바로 수강 신청하는 화면의 구조와 결정 기록. 전체 폴더 규칙은 [프론트엔드 아키텍처](../architecture.md), 작성 규칙은 [개발 컨벤션](../conventions.md) 참조.

| 항목 | 내용 |
| --- | --- |
| 대상 역할 | 수강생(`STUDENT`) |
| 코드 위치 | `src/domains/course/` |
| 경로 | `/courses` |
| 디자인 | Figma `[예시] 모든 강의` |
| 현재 상태 | 강의 목록(`GET /api/courses`)·검색·수강 신청 API 연결 완료. 정렬·분류는 모양만 표시 |
| 최종 수정 | 2026-12-23 |

## 1. 구조

```mermaid
flowchart TB
  Page["<b>CourseListPage</b><br/>조회 조건 · 목록 상태"]

  Page --> Filters["<b>CourseFilters</b><br/>검색 · 정렬 · 분류"]
  Page --> Item["<b>CourseItem</b><br/>강의 카드"]
  Page --> Fetch["<b>fetchCourses()</b><br/>강의 목록 (임시 데이터)"]
  Page --> Hook["<b>useEnrollment()</b><br/>수강 상태 · 수강 신청"]

  Hook --> Mine["GET /api/enrollments/me"]
  Hook --> Enroll["POST /api/courses/{id}/enrollment"]
  Page --> Layout["<b>StudyLayout</b><br/>헤더 강의 메뉴 · 사용자 표시"]
```

## 2. 사용 API

| 메서드 | 경로 | 용도 | 상태 |
| --- | --- | --- | --- |
| `GET` | `/api/courses` | 전체 강의 목록 | 백엔드 미구현. `api.ts`의 임시 데이터 사용 |
| `GET` | `/api/enrollments/me` | 카드의 수강 중·수료 표시 | 연결 |
| `POST` | `/api/courses/{course_id}/enrollment` | 바로 신청 | 연결 |

- 신청에 성공하면 목록을 다시 조회하지 않고 카드 상태만 변경
- 409 `LEARNING_ALREADY_ENROLLED`는 이미 신청한 상태이므로 수강 중으로 표시
- 그 밖의 오류는 해당 카드 안에 표시

## 3. 결정 사항

| 결정 | 이유 |
| --- | --- |
| `study/`와 분리해 `course/` 도메인으로 구성 | 강의 탐색·신청과 학습 진행은 다른 기능 |
| 로그인한 수강생의 로고 이동 위치는 `/home` | 로그인 후 첫 화면과 통일. 강의 탐색은 헤더의 강의 메뉴 사용. 로그인 전은 메인 화면(`/`) 유지 |
| 로그인 직후 첫 화면은 `/home` 유지 | 학습 중인 강의를 바로 이어서 진행 |
| 강의 목록과 수강 상태를 따로 조회해 화면에서 결합 | 목록 API가 사용자와 관계없는 응답을 유지할 수 있음 |
| 조회 조건을 `CourseListParams` 하나로 관리 | 검색·정렬·분류가 생겨도 화면 구조를 바꾸지 않고 API에 전달 |
| 임시 목록에는 실제로 신청 가능한 강의만 표시 | 없는 강의를 신청하는 오류 방지 |

## 4. 백엔드 API가 생기면 바꿀 곳

| API | 변경 위치 |
| --- | --- |
| 정렬·분류 | `CourseListPage`의 `<CourseFilters filtersDisabled>`에서 `filtersDisabled` 제거하고 `fetchCourses()`에서 `sort`, `category`를 쿼리로 전달 |
| 분류 목록 | `CourseFilters`의 `CATEGORIES`와 `types.ts`의 `CourseCategory`를 백엔드 값에 맞춤 |

## 5. 남은 작업

- [x] 전체 강의 조회 API 연결
- [x] 검색 연결. `keyword`로 강의 이름·코드 부분 일치, 입력이 멈추고 300ms 뒤 요청
- [ ] 정렬·분류 연결(백엔드에 분류·인기 데이터 필요)
- [ ] 강의가 많아지면 페이지 번호 추가
- [ ] 난이도 등 카드에 추가로 표시할 정보 결정
