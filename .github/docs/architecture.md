# AWSome 프론트엔드 아키텍처

React와 TypeScript로 화면을 작성하고 Vite로 빌드. 프론트엔드에 **도메인 기반 모듈 구조** (Domain-based module structure)를 적용하고, 같은 도메인의 화면·컴포넌트·API 호출 코드를 한곳에 배치.

## 디렉터리 구조

```text
src/
├── main.tsx       # React 앱 진입점
├── App.tsx        # 최상위 컴포넌트
├── index.css      # 전역 스타일, 색상 변수
├── components/    # 여러 도메인이 함께 쓰는 UI
│   └── layout/    # 서비스 공통 헤더·푸터·페이지 틀
└── domains/
    ├── auth/     # 로그인·인증 화면
    └── admin/    # 관리자 화면
        ├── layout/      # 관리자 공통 왼쪽 메뉴·운영자 표시
        └── monitoring/  # 시스템 상태 화면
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
| `.github/docs/<도메인>/decisions.md` | 화면 동작, 권한, 백엔드와 공유하는 연동 결정. 화면별로 나눌 때는 `<도메인>/<화면>/decisions.md`. 예시 [관리자 시스템 상태](admin/monitoring/decisions.md) |

## 공통 레이아웃

헤더는 왼쪽 로고와 오른쪽 사용자 영역으로 구성. 로고는 모든 역할이 같고 사용자 영역만 다름. 헤더와 푸터는 `SiteLayout` 하나로 관리하고, 도메인 레이아웃에서 달라지는 부분만 전달.

```mermaid
flowchart TB
  Learner["학습자 레이아웃<br/>(예정)"] --> Site
  Instructor["강사 레이아웃<br/>(예정)"] --> Site
  Admin["AdminLayout<br/>운영자 표시<br/>왼쪽 메뉴"] --> Site

  Site["<b>SiteLayout</b><br/>서비스 공통 틀"]

  Site --> Header["SiteHeader<br/>로고 · 사용자 영역"]
  Site --> Body["children<br/>화면 본문"]
  Site --> Footer["SiteFooter<br/>서비스 안내"]
```

| 역할 | `headerEnd` (오른쪽 사용자 영역) | `width` |
| --- | --- | --- |
| 학습자 (예정) | 로그인 · 회원가입 또는 내 학습 | `default` |
| 강사 (예정) | 운영자 모드 · 강사 이름 | `wide` |
| 관리자 | 운영자 모드 · 관리자 이름 | `wide` |

```tsx
<SiteLayout
  width="wide"
  headerEnd={<UserProfile name={user.display_name} roleLabel="관리자" />}
>
  {/* 왼쪽 메뉴와 화면 본문 */}
</SiteLayout>
```

- 도메인마다 헤더와 푸터를 새로 만들지 않음
- 로그인한 사용자 정보는 `src/domains/auth/useCurrentUser.ts`에서만 가져옴. 이름을 화면에 직접 적지 않음. 로그인 연동 전까지 예시 사용자 반환
- 마이페이지가 생기면 `UserProfile`의 `href`에 경로 지정
- 푸터 항목은 `SiteFooter.tsx`에서 관리. 화면이 구현된 항목만 `path` 지정
- 왼쪽 메뉴처럼 한 도메인에서만 쓰는 영역은 `src/domains/<도메인>/layout/`에 배치
- 모든 역할에 적용할 변경은 `SiteHeader`·`SiteFooter`에서 수정. 특정 역할의 문구나 메뉴는 넣지 않음

## API 연동

- 상대 경로 `/api/...`로 FastAPI 호출. 예시 `/api/courses`
- 백엔드에 합의된 요청·응답 형식과 오류 상태를 기준으로 TypeScript 타입 정의
- 개발 환경에서는 Vite 프록시 사용. 운영에서는 CloudFront에서 `/api/*`를 백엔드로 전달하도록 인프라 저장소에서 설정
- 화면 진입 제어와 버튼 노출에 역할 사용. API 접근 권한 검사는 백엔드에서 수행
