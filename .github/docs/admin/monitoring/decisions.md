# 관리자 시스템 상태(모니터링) 화면 결정 사항

관리자가 서비스와 인프라 상태를 한 화면에서 확인하는 페이지의 구조와 결정 기록. 전체 폴더 규칙은 [프론트엔드 아키텍처](../../architecture.md), 작성 규칙은 [개발 컨벤션](../../conventions.md) 참조.

| 항목 | 내용 |
| --- | --- |
| 대상 역할 | 관리자 |
| 코드 위치 | `src/domains/admin/monitoring/` |
| 경로 | `/admin/monitoring`. `ADMIN` 역할만 진입(`RequireAuth`) |
| 디자인 | Figma `awsome-project-3` > 레퍼런스 페이지 > 시스템 상태 |
| 현재 상태 | UI 구현 완료, 데이터는 예시 값(`mockData.ts`) |
| 최종 수정 | 2026-12-22 |

## 1. 폴더 구조

```mermaid
flowchart TB
  Page["<b>MonitoringPage.tsx</b><br/>화면 구성"]

  Page --> Layout["<b>admin/layout/</b><br/>AdminLayout<br/>왼쪽 메뉴 · 운영자 표시"]
  Page --> Parts["<b>monitoring/components/</b><br/>카드별 화면"]
  Page --> Hook["<b>useMonitoring()</b><br/>조회 기간 · 새로고침 · 오류"]

  Layout --> Site["<b>src/components/layout/</b><br/>SiteLayout<br/>공통 헤더 · 푸터"]
  Parts --> Common["<b>src/components/</b><br/>Card · Button · DataTable 등<br/>공통 UI"]
  Hook --> Api["<b>api.ts</b><br/>fetchMonitoringOverview()"]
  Api --> Mock["<b>mockData.ts</b><br/>createMockOverview()"]
```

| 위치 | 넣는 것 | 넣지 않는 것 |
| --- | --- | --- |
| `src/components/` | 도메인을 모르는 공통 UI | 관리자·모니터링 용어나 타입 |
| `src/components/layout/` | 서비스 전체가 쓰는 헤더, 푸터, 페이지 틀 | 역할별 메뉴나 문구 |
| `admin/layout/` | 모든 관리자 화면이 쓰는 왼쪽 메뉴, 운영자 표시 | 헤더·푸터 자체, 특정 화면의 내용 |
| `admin/monitoring/` | 시스템 상태 화면 전용 훅, API, 타입, 카드 | 다른 관리자 화면에서 쓰는 코드 |

### 헤더와 푸터

서비스 공통 `SiteLayout`을 사용. 역할별 구성과 사용법은 [공통 레이아웃](../../architecture.md#공통-레이아웃) 참조. `AdminLayout`은 운영자 표시, 관리자 이름, 왼쪽 메뉴만 추가.

### 새 관리자 화면을 추가할 때

1. `src/domains/admin/<화면>/`에 페이지 컴포넌트 추가. 예시 `admin/users/UsersPage.tsx`
2. 페이지를 `AdminLayout`으로 감싸고 `activeMenu` 지정
3. `admin/layout/adminMenu.ts`의 해당 메뉴에 `path` 추가. `path`가 없는 메뉴는 준비 중으로 처리

`activeMenu`와 일치하는 메뉴는 배경이 `--color-warm-bg`로 바뀜. 메뉴 아이콘은 `admin/layout/AdminMenuIcon.tsx`에서 관리

```tsx
export function UsersPage() {
  return <AdminLayout activeMenu="users">{/* 화면 본문 */}</AdminLayout>
}
```

### 관리자 메뉴 구성

| 순서 | 메뉴 | `activeMenu` | 상태 |
| --- | --- | --- | --- |
| 1 | 운영 | `operations` | 구현. [결정 사항](../dashboard/decisions.md) |
| 2 | 사용자·권한 관리 | `users` | 준비 중 |
| 3 | 콘텐츠 관리 | `contents` | 준비 중 |
| 4 | 하네스 규칙 | `harness-rules` | 준비 중 |
| 5 | 감사 로그 | `audit-logs` | 준비 중 |
| 6 | 시스템 상태 | `monitoring` | 구현 |
| 7 | 비전 관제 | `yolo` | 준비 중 |
| 8 | 추론 게이트웨이 | `inference-gateway` | 준비 중 |

- **운영**은 관리자가 로그인하면 바로 보이는 대시보드
- 기존 `모델·비용 설정`과 `모델 비교·트레이스` 탭은 삭제하고, 해당 내용은 운영 화면에 포함

## 2. 데이터 흐름

```mermaid
sequenceDiagram
  actor Admin as 관리자
  participant Page as MonitoringPage
  participant Hook as useMonitoring()
  participant Api as api.ts
  participant Server as FastAPI (예정)

  Admin->>Page: 화면 진입
  Page->>Hook: 상태 구독
  Hook->>Api: fetchMonitoringOverview(range)
  Api-->>Server: 현재는 createMockOverview(range)로 대체
  Api->>Hook: MonitoringOverview
  Hook->>Page: data · error
  Page->>Admin: 카드 표시

  loop 30초마다 (자동 새로고침이 켜진 동안)
    Hook->>Api: fetchMonitoringOverview(range)
    Api->>Hook: MonitoringOverview
  end

  Admin->>Page: 조회 기간 변경
  Page->>Hook: setRange(range)
  Hook->>Api: fetchMonitoringOverview(range)

  Admin->>Page: 확인 처리
  Page->>Hook: acknowledge()
  Hook->>Api: acknowledgeSummary()
```

| 함수 | 파일 | 역할 |
| --- | --- | --- |
| `useMonitoring()` | `useMonitoring.ts` | 조회 기간, 자동 새로고침, 오류, 확인 처리 상태 관리 |
| `fetchMonitoringOverview(range)` | `api.ts` | 화면 전체 데이터 조회 |
| `acknowledgeSummary()` | `api.ts` | 현재 상태 알림 확인 처리 |
| `createMockOverview(range)` | `mockData.ts` | 예시 데이터 생성. API 연결 후 삭제 |
| `formatDeployedAt()` · `formatEventAt()` | `format.ts` | 서울 시간 기준 시각 표시 |

## 3. 화면 상태

```mermaid
stateDiagram-v2
  [*] --> Loading
  Loading --> Ready: 조회 성공
  Loading --> Failed: 조회 실패
  Failed --> Ready: 다시 시도 성공
  Ready --> Stale: 갱신 실패
  Stale --> Ready: 갱신 성공

  Loading: 불러오는 중 안내
  Ready: 지표 표시
  Failed: 오류 안내와 다시 시도
  Stale: 마지막 값 유지 + 오류 안내
```

갱신에 실패해도 화면을 비우지 않음. 장애 상황에서 마지막 지표가 사라지면 원인을 찾기 어렵기 때문.

## 4. 지표 출처

**지표 조회**

```mermaid
flowchart LR
  Apps["api · mcp · LiteLLM"] --> Prom["Prometheus"]
  Svc["ALB · RDS · Redis<br/>Lambda · Bedrock"] --> CW["CloudWatch"]
  Prom --> Backend["FastAPI<br/>모니터링 API (예정)"]
  CW --> Backend
  Argo["Argo CD"] --> Backend
  Backend --> Hook["useMonitoring()"]
  Hook --> UI["시스템 상태 화면"]
```

**알람 전달**

```mermaid
flowchart LR
  Prom["Prometheus 알람"] --> N8n["n8n"]
  CW["CloudWatch 알람"] --> N8n
  N8n --> Slack["Slack"]
  N8n --> Mail["이메일"]
```

브라우저는 Prometheus와 CloudWatch를 직접 호출하지 않음. 클러스터 내부 주소와 AWS 자격 증명을 브라우저에 노출하지 않기 위해 백엔드를 거침.

| 화면 영역 | 컴포넌트 | 출처 | 요구사항 |
| --- | --- | --- | --- |
| 상태 요약 | `SummaryBanner` | 발생 중인 알람 | – |
| 핵심 지표 | `KeyMetrics` | Prometheus · CloudWatch | M-2 |
| 서비스 연결 상태 | `ServiceTopology` | Prometheus · CloudWatch | – |
| 추이 그래프 | `TrendChart` | Prometheus · CloudWatch | M-1 · M-2 |
| 리소스 사용률 | `ResourceGauges` | Prometheus · CloudWatch · LiteLLM 비용 | M-1 · M-3 |
| AI 튜터 응답 구간 | `TutorTraceCard` | OTel 트레이스 | – |
| EKS 워크로드 | `ClusterWorkloads` | Prometheus | M-2 |
| 배포 버전 | `Deployments` | Argo CD · 프론트 배포 · Alembic | 최소 기준 |
| AWS 서비스 | `AwsServices` | CloudWatch | M-1 |
| LLM 비용 · 모델 | `LlmCostCard` · `ModelUsageCard` | LiteLLM · `cost_daily` | M-3 |
| 하네스 차단·오탐 | `HarnessChart` | `harness_events` · `guardrail_decisions` | M-3 |
| 알람 · 알림 이력 | `AlarmTable` · `AlarmHistory` | Prometheus · CloudWatch · n8n | M-1 · M-4 |

## 5. 결정 사항

| 결정 | 이유 |
| --- | --- |
| 화면 데이터를 `api.ts` 한 곳에서만 가져옴 | API 연결 시 컴포넌트를 고치지 않기 위함 |
| 헤더와 푸터는 `src/components/layout/`에서 서비스 공통으로 관리 | 모든 역할의 헤더가 로고와 크기가 같고 사용자 영역만 다름. 도메인별 중복 방지 |
| 응답 필드는 `snake_case` | 컨벤션의 합의된 JSON 필드명 규칙 |
| 그래프는 라이브러리 없이 SVG로 구현 | 그래프 종류가 적고, 피그마 모양과 색을 그대로 맞추기 쉬움 |
| 스타일은 CSS Modules와 `index.css` 색상 변수 사용 | 추가 패키지 없이 클래스 이름 충돌 방지. HEX 직접 입력 금지 |
| `react-router`로 경로 연결. 경로 목록은 `App.tsx`에서 관리 | 학습하기 화면이 여러 경로를 사용해 함께 도입. 방식은 팀 합의 필요 |
| 인프라 구성도의 노드 위치는 화면에 고정 | 구조는 자주 바뀌지 않음. 상태와 설명만 API 값 사용 |
| 외부 도구 주소는 `VITE_*` 환경 변수로 설정 | 배포 환경마다 주소가 다름. 비어 있으면 비활성 표시 |

### 색상 규칙

| 상황 | 색 |
| --- | --- |
| 일반 지표 | `--color-info` 파랑. 두 번째 항목은 `--color-success` 초록 |
| 주요 버튼 | `--color-apricot` 밝은 노랑 |
| 오탐 확정 | `--color-tangerine` 노랑 |
| 정상 / 지연 / 장애·알람 | `--color-success` / `--color-warning` / `--color-error` |

- 게이지는 `percent >= threshold_percent`이면 빨강, 아니면 파랑
- 게이지 기준값은 Prometheus·CloudWatch 알람 기준과 같은 값 사용
- 상태는 색만으로 구분하지 않고 글자를 함께 표시

## 6. API 연결 방법

아래 경로와 형식은 프론트엔드 제안이며 **백엔드와 합의 전**. 응답 전체 형식은 `types.ts`의 `MonitoringOverview` 참조.

| 메서드 | 경로 | 용도 |
| --- | --- | --- |
| `GET` | `/api/admin/monitoring/overview?range=1h` | 화면 전체 데이터. `range`는 `15m` · `1h` · `6h` · `24h` |
| `POST` | `/api/admin/monitoring/acknowledgements` | 현재 상태 알림 확인 처리 |

1. 백엔드와 응답 필드를 합의하고 `types.ts` 수정
2. `api.ts`의 두 함수 내용을 실제 요청으로 교체. 공통 요청 처리는 `src/api/`에 배치
3. `mockData.ts` 삭제

관리자 권한 검사는 백엔드에서 수행. 화면의 메뉴 숨김은 보안 수단이 아님.

## 7. 남은 작업

- [ ] 백엔드 API 형식 합의와 연결
- [x] 운영 대시보드 구현과 관리자 로그인 후 첫 화면 연결
- [ ] 라우터 도입 방식 팀 합의
- [x] 로그인 연동 후 헤더에 실제 관리자 이름 표시
- [ ] Grafana · CloudWatch · Argo CD · n8n · 트레이스 주소 설정
- [ ] 하네스 규칙 화면 구현 후 개선 제안 링크 연결
- [ ] 마이페이지 구현 후 헤더의 사용자 정보에 링크 연결
