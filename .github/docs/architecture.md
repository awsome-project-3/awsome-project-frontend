# AWSome 프론트엔드 아키텍처

React와 TypeScript로 화면을 작성하고 Vite로 빌드. 프론트엔드에 **도메인 기반 모듈 구조** (Domain-based module structure)를 적용하고, 같은 도메인의 화면·컴포넌트·API 호출 코드를 한곳에 배치.

## 디렉터리 구조

```text
src/
├── main.tsx       # React 앱 진입점
├── App.tsx        # 최상위 컴포넌트
├── index.css      # 전역 스타일
└── domains/
    ├── auth/     # 로그인·인증 화면
    └── admin/    # 관리자 화면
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
| `src/api/` | 공통 HTTP 요청과 응답·오류 처리. 개별 엔드포인트 호출은 각 도메인의 `api.ts`에 배치 |
| `.github/docs/<도메인>/decisions.md` | 화면 동작, 권한, 백엔드와 공유하는 연동 결정 |

## API 연동

- 상대 경로 `/api/...`로 FastAPI 호출. 예시 `/api/courses`
- 백엔드에 합의된 요청·응답 형식과 오류 상태를 기준으로 TypeScript 타입 정의
- 개발 환경에서는 Vite 프록시 사용. 운영에서는 CloudFront에서 `/api/*`를 백엔드로 전달하도록 인프라 저장소에서 설정
- 화면 진입 제어와 버튼 노출에 역할 사용. API 접근 권한 검사는 백엔드에서 수행
