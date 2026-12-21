# AWSome Frontend

AWSome은 AWS를 공부하는 학습자가 AI 튜터에게 궁금한 점을 질문하고 모의시험으로 실력을 점검할 수 있는 LMS 기반 학습 서비스입니다.

### 프로젝트 기간

`2026-12-18` ~ `2026-12-24`

## Tech Stack

### Language

![TypeScript 6.0.x](https://img.shields.io/badge/TypeScript-6.0.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)

### Framework & Libraries

![React 19.3.x](https://img.shields.io/badge/React-19.3.x-087EA4?style=for-the-badge&logo=react&logoColor=white)

### Build & CI/CD

![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-0868CD?style=for-the-badge&logo=githubactions&logoColor=white)

## 로컬 실행 및 빌드

### 개발 서버 실행

Node.js 24와 npm 필요.

```bash
npm ci
npm run dev
```

기본 접속 주소는 `http://localhost:5173`. `/api/*` 요청은 로컬 FastAPI(`http://127.0.0.1:8000`)로 전달. 백엔드 주소가 다르면 [`.env.example`](.env.example)을 참고해 `.env.local`의 `API_PROXY_TARGET` 설정.

### 코드 검사 및 빌드

```bash
npm run lint
npm run build
```

빌드 결과는 `dist/`에 생성. S3·CloudFront 배포와 운영 API 라우팅은 인프라 저장소에서 관리.

## 개발 문서

- [프론트엔드 아키텍처](.github/docs/architecture.md)
- [공통 개발 컨벤션](.github/docs/conventions.md)
- [GitHub 이슈 템플릿](.github/ISSUE_TEMPLATE/frontend_issue_template.md)
