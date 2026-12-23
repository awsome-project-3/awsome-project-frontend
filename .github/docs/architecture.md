# AWSome 프론트엔드 아키텍처

React와 TypeScript로 화면을 작성하고 Vite로 빌드. 프론트엔드에 **도메인 기반 모듈 구조** (Domain-based module structure)를 적용하고, 같은 도메인의 화면·컴포넌트·API 호출 코드를 한곳에 배치.

## 디렉터리 구조

```text
src/
├── main.tsx       # React 앱 진입점
├── App.tsx        # 최상위 컴포넌트, 화면 경로(라우터)
├── index.css      # 전역 스타일, 색상 변수
├── api/           # 공통 HTTP 요청, 토큰 보관, 오류 처리
├── components/    # 여러 도메인이 함께 쓰는 UI
│   └── layout/    # 서비스 공통 헤더·푸터·페이지 틀
└── domains/
    ├── landing/  # 로그인 전 메인 화면
    ├── auth/     # 로그인·회원가입 화면, 현재 사용자
    ├── course/   # 강의 전체 조회, 수강 신청
    ├── study/    # 학습하기, 진도 보기, 내 정보 화면
    │   ├── layout/      # 학습자 공통 왼쪽 메뉴·사용자 표시
    │   └── components/  # 학습하기 화면 카드·목차·본문
    ├── tutor/    # AI 튜터 패널. 학습 진행 화면에 배치
    ├── practice/ # AI가 질문하기 화면
    ├── appeal/   # 이의신청 카드·내역과 API. 강사·관리자 검토 화면의 공통 UI 포함
    ├── mock-exam/  # 모의시험 목록·시작 전 확인·응시·결과 화면
    │   └── yolo/        # 응시 중 카메라 자리 확인(브라우저 YOLO 추론)
    ├── instructor/ # 강사 화면. 대시보드, 이의신청 내역
    └── admin/    # 관리자 화면
        ├── layout/      # 관리자 공통 왼쪽 메뉴·운영자 표시
        ├── monitoring/     # 시스템 상태 화면
        ├── harness-rules/  # 하네스 규칙 화면
        ├── harness-events/ # 하네스 차단 기록 화면
        ├── question-corrections/ # 이의신청 처리 결과, 문항 정정 화면
        └── yolo/           # 비전 관제 화면
```

### 도메인 내부 파일 배치

도메인 전용 파일은 처음에 도메인 폴더 바로 아래에 배치. 아래 로그인 예시에서 필요한 파일부터 추가.

```text
src/domains/auth/
├── LoginPage.tsx   # 로그인 화면 구성
├── LoginForm.tsx   # 입력과 제출 UI
├── useLogin.ts     # 요청 중 상태와 성공·실패 처리
├── api.ts          # 로그인 API 호출
└── types.ts        # 로그인 요청·응답 타입
```

파일이 늘어나 탐색이 어려워지면 관련 파일을 하위 폴더로 분리. 여러 도메인에서 쓰는 코드는 공통 위치에 배치.

| 경로 | 역할 |
| --- | --- |
| `src/components/` | 여러 도메인에서 재사용하는 버튼, 입력창 등 공통 UI |
| `src/components/layout/` | 서비스 전체가 쓰는 헤더, 푸터, 페이지 틀 |
| `src/domains/<도메인>/layout/` | 해당 도메인에서만 달라지는 메뉴와 표시. 공통 틀을 감싸서 사용 |
| `src/api/` | 공통 HTTP 요청과 응답·오류 처리. 개별 엔드포인트 호출은 각 도메인의 `api.ts`에 배치 |
| `.github/docs/<도메인>/decisions.md` | 화면 동작, 권한, 백엔드와 공유하는 연동 결정. 화면별로 나눌 때는 `<도메인>/<화면>/decisions.md`. 예시 [관리자 시스템 상태](admin/monitoring/decisions.md), [학습하기](study/decisions.md), [강의 전체 조회](course/decisions.md), [AI 튜터](tutor/decisions.md) |

## 공통 레이아웃

헤더는 왼쪽 로고·메뉴와 오른쪽 사용자 영역으로 구성. 로고 이동 경로(`logoTo`), 메뉴(`headerMenu`), 사용자 영역(`headerEnd`)은 역할마다 다름. 헤더와 푸터는 `SiteLayout` 하나로 관리하고, 도메인 레이아웃에서 달라지는 부분만 전달.

```mermaid
flowchart TB
  Learner["StudyLayout<br/>강의 메뉴 · 사용자 표시 · 로그아웃<br/>왼쪽 메뉴"] --> Site
  Instructor["InstructorLayout<br/>강사 모드 표시<br/>왼쪽 메뉴"] --> Site
  Admin["AdminLayout<br/>운영자 표시<br/>왼쪽 메뉴"] --> Site

  Site["<b>SiteLayout</b><br/>서비스 공통 틀"]

  Site --> Header["SiteHeader<br/>로고 · 메뉴 · 사용자 영역"]
  Site --> Body["children<br/>화면 본문"]
  Site --> Footer["SiteFooter<br/>서비스 안내"]
```

| 역할 | `headerEnd` (오른쪽 사용자 영역) | `width` |
| --- | --- | --- |
| 학습자 | 사용자 이름 · 로그아웃 | `wide` |
| 강사 | 강사 모드 · 강사 이름 | `wide` |
| 관리자 | 운영자 모드 · 관리자 이름 | `wide` |

```tsx
<SiteLayout
  width="wide"
  headerEnd={<UserProfile name={user.nickname} roleLabel="관리자" />}
>
  {/* 왼쪽 메뉴와 화면 본문 */}
</SiteLayout>
```

- 도메인마다 헤더와 푸터를 새로 만들지 않음
- 로그인한 사용자 정보는 `src/domains/auth/useCurrentUser.ts`에서만 가져옴. 이름을 화면에 직접 적지 않음. `GET /api/auth/me` 응답(`id`, `email`, `nickname`, `role`)을 반환하며 `RequireAuth`로 감싼 화면에서만 사용
- 마이페이지가 생기면 `UserProfile`의 `href`에 경로 지정
- 푸터 항목은 `SiteFooter.tsx`에서 관리. 화면이 구현된 항목만 `path` 지정
- 왼쪽 메뉴처럼 한 도메인에서만 쓰는 영역은 `src/domains/<도메인>/layout/`에 배치
- 모든 역할에 적용할 변경은 `SiteHeader`·`SiteFooter`에서 수정. 특정 역할의 문구나 메뉴는 넣지 않음

## 화면 경로와 권한

`react-router`로 화면 경로를 관리하고 경로 목록은 `App.tsx`에 둠. 로그인이 필요한 화면은 `RequireAuth`로 감싸고 진입 가능한 역할을 지정.

| 경로 | 화면 | 역할 |
| --- | --- | --- |
| `/` | 메인. 로그인 전 서비스 소개. 로그인한 상태면 역할별 첫 화면으로 이동 | 모두 |
| `/login` | 로그인. 로그인 후 역할별 첫 화면으로 이동(`auth/homePath.ts`) | 모두 |
| `/signup` | 회원가입. 수강생·강사만 선택 가능하며 가입 후 자동 로그인 | 모두 |
| `/home` | 학습자 홈(대시보드). 수강생 로그인 후 첫 화면이자 로고 이동 위치 | `STUDENT` |
| `/courses` | 강의 전체 조회, 수강 신청 | `STUDENT` |
| `/study` | 학습하기 | `STUDENT` |
| `/study/courses/:courseId/sections/:sectionId` | 학습 진행 | `STUDENT` |
| `/progress` | 진도 보기. 단원별 진도·정답률, 학습 통계, 약점 단원 | `STUDENT` |
| `/practice` | AI가 질문하기 단원 선택 | `STUDENT` |
| `/practice/sets/:setId` | AI가 질문하기 문제 풀이 | `STUDENT` |
| `/appeals` | 이의신청 내역과 결과 | `STUDENT` |
| `/exams` | 모의시험 목록 | `STUDENT` |
| `/exams/:examId/start` | 모의시험 시작 전 확인. 카메라 자리 확인 | `STUDENT` |
| `/exam-sessions/:sessionId` | 모의시험 응시 | `STUDENT` |
| `/exam-sessions/:sessionId/result` | 모의시험 결과 | `STUDENT` |
| `/my-info` | 내 정보. 이름·이메일, 완료 단원·섹션, 남은 학습 시간 | `STUDENT` |
| `/admin` | 관리자 대시보드(운영 메뉴). 관리자 로그인 후 첫 화면 | `ADMIN` |
| `/admin/monitoring` | 시스템 상태 | `ADMIN` |
| `/admin/harness-rules` | 하네스 규칙 | `ADMIN` |
| `/admin/harness-events` | 하네스 차단 기록 | `ADMIN` |
| `/admin/yolo` | 비전 관제. 응시자 자리 상태 | `ADMIN` |
| `/admin/question-corrections` | 이의신청 처리 결과와 문항 정정 | `ADMIN` |
| `/instructor` | 강사 대시보드. 강사 로그인 후 첫 화면 | `INSTRUCTOR` |
| `/instructor/appeals` | 이의신청 검토와 처리 이력 | `INSTRUCTOR` |

- 시작 전 확인과 응시 화면은 `ExamYoloProvider` 라우트 아래에 두어 카메라·모델을 함께 씀. 자세한 내용은 [모의시험 결정 사항](mock-exam/decisions.md) 참조
- 없는 경로는 `/`로 이동. 로그인한 상태면 역할별 첫 화면으로 다시 이동
- 역할이 맞지 않는 화면에 들어오면 자기 역할의 첫 화면으로 이동(`RequireAuth`)
- 로그인이 만료돼 다시 로그인하면 보던 화면으로 복귀. 직접 로그아웃한 뒤에는 역할별 첫 화면으로 이동
- 액세스 토큰은 `sessionStorage`에 보관(`src/api/token.ts`). API가 401을 반환하면 토큰을 지우고 로그인 화면으로 이동

## API 연동

- 상대 경로 `/api/...`로 FastAPI 호출. 예시 `/api/courses`
- 백엔드에 합의된 요청·응답 형식과 오류 상태를 기준으로 TypeScript 타입 정의
- 개발 환경에서는 Vite 프록시 사용. 운영에서는 CloudFront에서 `/api/*`를 백엔드로 전달하도록 인프라 저장소에서 설정
- 화면 진입 제어와 버튼 노출에 역할 사용. API 접근 권한 검사는 백엔드에서 수행
