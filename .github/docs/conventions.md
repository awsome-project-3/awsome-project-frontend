# AWSome Frontend 개발 컨벤션

## 커밋

### 커밋 메시지 형식

```text
<작업 타입>: <작업 내용>
```

### 작업 타입

| **타입** | **설명** |
| --- | --- |
| `begin` | 프로젝트 시작 |
| `feat` | 새로운 기능 추가 및 구현 |
| `docs` | 문서 파일 추가 및 수정 |
| `add` | 기존 기능에 코드 추가 및 수정 |
| `typos` | 단순 오타 수정 |
| `fix` | 버그 및 에러 수정 |
| `test` | 테스트 코드 작성 및 수정 |
| `rename` | 파일·경로 이동 또는 이름 변경 |
| `refactor` | 코드 리팩토링 |
| `comment` | 주석 추가 및 변경 |
| `remove` | 파일·코드 삭제 |
| `branch` | 브랜치 추가 및 병합 |
| `chore` | 빌드·패키지 관리·환경 설정 변경 |

## 브랜치

### 브랜치 구조

| **브랜치** | **역할** |
| --- | --- |
| `main` | 단계별 완료 버전 기록 |
| `develop` | 기능 통합 브랜치. 병합 시 서비스 주소에 자동 배포 |
| `feature/기능명` | 개별 기능을 개발하는 브랜치 |

- 브랜치 이름 형식 `feature/기능명-세부기능명`
- 브랜치 이름에서 기능명과 세부기능명은 하이픈(`-`)으로 연결
- 예시 `feature/admin-monitoring`

## 풀 리퀘스트(PR)

### 생성 및 병합

1. 기능 개발 완료 후 `develop`을 대상으로 PR 생성
2. PR 제목은 커밋 메시지와 동일한 형식 사용
3. PR 본문에 작업 내용, 주요 변경 사항, 테스트 결과 작성
4. **리뷰어 1명 이상 승인** 확보
5. 필요한 테스트와 코드 리뷰 완료 후 병합
6. 병합 후 사용이 끝난 기능 브랜치 삭제

### PR 제목 형식

```text
<작업 타입>: <작업 내용>
```

**작성 예시**

```text
feat: 과정 목록 화면 구현
fix: 로그인 토큰 만료 오류 수정
refactor: 공통 폼 컴포넌트 정리
docs: API 명세서 업데이트
```

### 자동 검사와 배포

| 상황 | 동작 |
| --- | --- |
| `develop`, `main` 대상 PR 생성·수정 | `verify` 검사 자동 실행 (lint, 타입 체크, 빌드) |
| `develop` 병합 | 서비스 주소에 자동 배포 |

- `verify` 검사 통과 후 병합
- 병합 즉시 서비스에 반영되므로 화면 확인을 마친 변경만 병합
- 배포 후 문제 발생 시 해당 PR을 Revert해 병합
- `VITE_*` 값은 빌드 결과에 공개되므로 비밀값 사용 금지
- `.github/workflows` 수정이 필요하면 인프라 담당에게 요청
- 상세 내용은 [인프라 저장소 문서](https://github.com/awsome-project-3/awsome-project-infra/blob/develop/docs/handoff/frontend/ci-and-deploy.md) 참조

## 코드 컨벤션

### 도메인 기반 모듈 구조

프론트엔드에 **도메인 기반 모듈 구조** (Domain-based module structure) 적용. 인증, 관리자 등 서비스 영역별로 코드 배치. 전체 구조는 [프론트엔드 코드 구조](architecture.md) 참조.

- 도메인에서만 쓰는 화면·컴포넌트·훅·API 호출·타입은 `src/domains/<도메인>/` 바로 아래에 배치. 예시 `auth/LoginPage.tsx`, `auth/useLogin.ts`, `auth/api.ts`
- 도메인 폴더는 소문자로 작성하고, 여러 단어는 하이픈(`-`)으로 연결. 예시 `mock-exam/`
- 도메인 내 파일이 늘어나 탐색이 어려워질 때 관련 파일을 하위 폴더로 분리
- 헤더와 푸터는 도메인마다 만들지 않고 `src/components/layout/`의 `SiteLayout` 사용. 사용법은 [공통 레이아웃](architecture.md#공통-레이아웃) 참조
- 여러 도메인에서 재사용하는 UI는 `src/components/`, 공통 HTTP 요청 처리는 `src/api/`에 배치

### TypeScript 및 API 규칙

- 컴포넌트와 컴포넌트 파일은 PascalCase 사용. 예시 `CourseList.tsx`
- 함수와 지역 변수는 camelCase 사용. React 훅은 `use`로 시작
- Props, API 요청·응답 등 모듈 경계에는 TypeScript 타입 명시. 지역 변수는 타입 추론 활용
- URL의 여러 단어는 하이픈으로 연결. 예시 `/mock-exams`
- API에 합의된 JSON 필드명 사용. 예시 `course_id`
- PR 제출 전 `npm run lint`와 `npm run build` 실행

## 설계 결정 공유

- 구현 전 아키텍처와 담당 기능의 결정 문서, 관련 이슈 확인
- 다른 화면이나 백엔드에 영향을 주는 변경은 연동 규격과 함께 기록하고 담당자에게 리뷰 요청
