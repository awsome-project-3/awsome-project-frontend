import type { MonitoringOverview, TimeRange } from './types'

const NOW = '2026-12-22T16:42:00+09:00'

const RANGE_MINUTES: Record<TimeRange, number> = { '15m': 15, '1h': 60, '6h': 360, '24h': 1440 }

/** Figma '시스템 상태' 화면의 예시 값. API 연결 후 삭제. */
export function createMockOverview(range: TimeRange): MonitoringOverview {
  const period = {
    started_at: new Date(Date.parse(NOW) - RANGE_MINUTES[range] * 60_000).toISOString(),
    ended_at: NOW,
  }

  return {
    generated_at: NOW,
    summary: {
      status: 'delayed',
      title: 'LiteLLM 응답이 느리고, 노드 메모리가 부족해요',
      detail: '오탐 판정 p95 4.8s (기준 4s) · 노드 메모리 87% (기준 80%) · Slack 알림 보냄',
      acknowledged: false,
    },
    key_metrics: [
      { key: 'availability', label: '가용성 (30일)', value: 99.96, unit: '%', note: '목표 99.9%', status: 'ok', series: [5, 5, 5, 4.6, 5, 5, 5, 4.8, 5, 5, 5, 5] },
      { key: 'api-requests', label: 'API 요청', value: 186, unit: '건/분', note: '1시간 전보다 +6%', status: 'ok', series: [4, 4.4, 4.1, 5, 4.8, 5.4, 5.1, 5.8, 5.5, 6.2, 6, 6.4] },
      { key: 'error-rate', label: '5xx 오류율', value: 0.12, unit: '%', note: '기준 1% 이하', status: 'ok', series: [2, 1, 2, 1, 3, 2, 1, 2, 4, 2, 1, 2] },
      { key: 'api-latency', label: 'API 지연 p95', value: 120, unit: 'ms', note: '기준 500ms 이하', status: 'ok', series: [4, 4.5, 4, 4.8, 4.2, 4.6, 4, 4.4, 4.9, 4.3, 4.5, 4.4] },
      { key: 'llm-latency', label: 'LLM 지연 p95', value: 4.8, unit: 's', note: '기준 4s 초과', status: 'delayed', series: [2.6, 2.7, 2.5, 2.8, 2.7, 3, 2.9, 3.3, 3.6, 4.2, 4.6, 4.8] },
    ],
    topology: [
      { id: 'cloudfront', status: 'ok', detail: '요청 312건/분' },
      { id: 'frontend-s3', status: 'ok', detail: 'OAC · 비공개' },
      { id: 'alb', status: 'ok', detail: '정상 대상 2/2' },
      { id: 'api', status: 'ok', detail: 'p95 120ms' },
      { id: 'mcp', status: 'ok', detail: 'p95 85ms' },
      { id: 'litellm', status: 'delayed', detail: 'p95 4.8s' },
      { id: 'argocd', status: 'ok', detail: '동기화됨' },
      { id: 'prometheus', status: 'ok', detail: '수집 대상 14/14' },
      { id: 'rds', status: 'ok', detail: 'CPU 32% · 연결 24개' },
      { id: 'redis', status: 'ok', detail: '메모리 18% · 적중률 94%' },
      { id: 'llm-providers', status: 'ok', detail: 'NAT 경유 · 스로틀링 0건' },
      { id: 'lambda', status: 'ok', detail: 'S3 업로드로 실행 · 오류 0건' },
    ],
    trends: [
      {
        key: 'requests', title: '분당 요청 수', source: 'Prometheus', unit: '', value_unit: '건', threshold: null, axis_max: 250, axis_ticks: [0, 100, 200], ...period,
        series: [
          { name: 'API', values: [152, 160, 155, 168, 172, 165, 178, 174, 181, 176, 188, 183, 186] },
          { name: 'LiteLLM', values: [14, 16, 15, 18, 17, 19, 18, 20, 19, 21, 23, 21, 22] },
        ],
      },
      {
        key: 'llm-latency', title: 'LLM 지연 p95', source: 'Prometheus', unit: 's', threshold: 4, axis_max: 6, axis_ticks: [0, 2, 6], ...period,
        series: [
          { name: 'AI 튜터', values: [1.7, 1.8, 1.7, 1.9, 1.8, 1.8, 1.9, 1.8, 2, 1.9, 2, 1.9, 1.9] },
          { name: '오탐 판정', values: [2.6, 2.7, 2.6, 2.8, 2.7, 2.9, 3, 3.1, 3.3, 3.7, 4.3, 4.6, 4.8] },
        ],
      },
      {
        key: 'error-rate', title: '5xx 오류율', source: 'CloudWatch', unit: '%', threshold: 1, axis_max: 1.5, axis_ticks: [0, 0.5, 1.5], ...period,
        series: [{ name: 'ALB', values: [0.1, 0.08, 0.12, 0.1, 0.2, 0.14, 0.1, 0.12, 0.34, 0.18, 0.1, 0.11, 0.12] }],
      },
    ],
    resources: [
      { key: 'node-cpu', label: '노드 CPU', percent: 46, threshold_percent: 80, detail: '노드 2대', usage_text: null },
      { key: 'node-memory', label: '노드 메모리', percent: 87, threshold_percent: 80, detail: '노드 2대', usage_text: null },
      { key: 'rds-cpu', label: 'RDS CPU', percent: 32, threshold_percent: 80, detail: '10분', usage_text: null },
      { key: 'rds-connections', label: 'RDS 연결', percent: 24, threshold_percent: 80, detail: null, usage_text: '24 / 100개' },
      { key: 'redis-memory', label: 'Redis 메모리', percent: 18, threshold_percent: 75, detail: null, usage_text: null },
      { key: 'llm-budget', label: 'LLM 월 예산', percent: 61, threshold_percent: 80, detail: null, usage_text: '₩18,400 / ₩30,000' },
    ],
    tutor_trace: {
      total_ms: 1900,
      spans: [
        { name: '하네스 사전 검사', duration_ms: 90 },
        { name: 'RAG 검색', duration_ms: 500 },
        { name: 'LLM 답변 생성', duration_ms: 1200 },
        { name: '하네스 사후 검사', duration_ms: 110 },
      ],
    },
    cluster: {
      ready_nodes: 2,
      total_nodes: 2,
      running_pods: 14,
      total_pods: 14,
      workloads: [
        { name: 'api · FastAPI', status: 'ok', ready_pods: 2, desired_pods: 2, cpu_percent: 38, memory_percent: 52, restarts_24h: 0, version: 'v1.4.2' },
        { name: 'mcp', status: 'ok', ready_pods: 1, desired_pods: 1, cpu_percent: 12, memory_percent: 31, restarts_24h: 0, version: 'v0.6.1' },
        { name: 'litellm', status: 'delayed', ready_pods: 2, desired_pods: 2, cpu_percent: 71, memory_percent: 64, restarts_24h: 1, version: 'v1.52' },
        { name: 'argocd', status: 'ok', ready_pods: 5, desired_pods: 5, cpu_percent: 9, memory_percent: 28, restarts_24h: 0, version: 'v3.2' },
        { name: 'prometheus·grafana', status: 'ok', ready_pods: 3, desired_pods: 3, cpu_percent: 24, memory_percent: 58, restarts_24h: 0, version: 'v3.8' },
        { name: 'n8n', status: 'ok', ready_pods: 1, desired_pods: 1, cpu_percent: 6, memory_percent: 22, restarts_24h: 0, version: 'v2.1' },
      ],
    },
    deployments: [
      { name: 'api', version: 'v1.4.2 · 9f3c2ab', status: 'synced', deployed_at: '2026-12-22T14:55:00+09:00' },
      { name: 'mcp', version: 'v0.6.1 · 41d0e7c', status: 'synced', deployed_at: '2026-12-20T11:10:00+09:00' },
      { name: 'litellm', version: 'v1.52 · b82fa16', status: 'synced', deployed_at: '2026-12-18T17:30:00+09:00' },
      { name: '프론트 (S3·CloudFront)', version: 'c70be93', status: 'deployed', deployed_at: '2026-12-21T19:05:00+09:00' },
      { name: 'DB 마이그레이션', version: 'Alembic · 3f7a21d', status: 'applied', deployed_at: '2026-12-22T14:54:00+09:00' },
    ],
    aws_services: [
      { name: 'ALB', status: 'ok', metrics: [{ label: '정상 대상', value: '2/2' }, { label: '5xx (1시간)', value: '13건' }, { label: '응답 p95', value: '138ms' }] },
      { name: 'RDS', status: 'ok', metrics: [{ label: 'CPU', value: '32%' }, { label: '연결 수', value: '24 / 100' }, { label: '남은 저장 공간', value: '14.2GB' }] },
      { name: 'Redis', status: 'ok', metrics: [{ label: '메모리', value: '18%' }, { label: '캐시 적중률', value: '94%' }, { label: '제거된 키', value: '0개' }] },
      { name: 'Lambda', status: 'ok', metrics: [{ label: '실행 (24시간)', value: '26회' }, { label: '오류', value: '0건' }, { label: '실행 시간 p95', value: '8.2s' }] },
      { name: 'Bedrock', status: 'ok', metrics: [{ label: '호출 (오늘)', value: '1,197회' }, { label: '스로틀링', value: '0건' }, { label: '지연 p95', value: '2.1s' }] },
    ],
    llm_cost: {
      month_total_krw: 18400,
      month_budget_krw: 30000,
      month_forecast_krw: 28900,
      daily: [
        { date: '2026-12-16', cost_krw: 760 },
        { date: '2026-12-17', cost_krw: 900 },
        { date: '2026-12-18', cost_krw: 820 },
        { date: '2026-12-19', cost_krw: 1010 },
        { date: '2026-12-20', cost_krw: 560 },
        { date: '2026-12-21', cost_krw: 640 },
        { date: '2026-12-22', cost_krw: 880 },
      ],
      by_feature: [
        { name: 'AI 튜터', cost_krw: 9800 },
        { name: 'AI가 질문하기', cost_krw: 4900 },
        { name: '오탐 판정·임베딩', cost_krw: 3700 },
      ],
    },
    model_request_count: 1930,
    model_usage: [
      { model: 'Bedrock · Claude', share_percent: 62, error_percent: 0.1, p95_latency_ms: 2100, status: 'ok' },
      { model: 'OpenAI · GPT', share_percent: 30, error_percent: 0.3, p95_latency_ms: 2600, status: 'ok' },
      { model: 'Ollama · 로컬', share_percent: 8, error_percent: 0, p95_latency_ms: 5400, status: 'delayed' },
    ],
    harness: {
      rules: [
        { code: 'PII-01', blocked: 212, false_positive: 31 },
        { code: 'EXAM-01', blocked: 88, false_positive: 19 },
        { code: 'INJ-02', blocked: 47, false_positive: 3 },
        { code: 'LIM-01', blocked: 12, false_positive: 0 },
      ],
      suggestions: ["EXAM-01 적용 범위를 '시험 모드'로 좁히기"],
    },
    alarms: [
      { name: 'LiteLLM 지연', condition: 'p95 4s 초과 5분', current_value: '4.8s', state: 'firing', source: 'Prometheus', channels: ['Slack'] },
      { name: '노드 메모리', condition: '80% 초과 5분', current_value: '87%', state: 'firing', source: 'Prometheus', channels: ['Slack'] },
      { name: 'ALB 5xx 급증', condition: '1% 초과 5분', current_value: '0.12%', state: 'ok', source: 'CloudWatch', channels: ['Slack'] },
      { name: 'RDS CPU', condition: '80% 초과 10분', current_value: '32%', state: 'ok', source: 'CloudWatch', channels: ['Slack'] },
      { name: 'RDS 저장 공간', condition: '5GB 미만', current_value: '14.2GB', state: 'ok', source: 'CloudWatch', channels: ['Slack', '이메일'] },
      { name: '파드 재시작 반복', condition: '10분 동안 3회 이상', current_value: '0회', state: 'ok', source: 'Prometheus', channels: ['Slack'] },
      { name: 'LLM 월 예산', condition: '80% 도달', current_value: '61%', state: 'ok', source: 'Prometheus', channels: ['이메일'] },
    ],
    alarm_events: [
      { id: '6', occurred_at: '2026-12-22T16:39:00+09:00', title: '노드 메모리 초과 발생', result: 'Slack 보냄', has_delivery_issue: false },
      { id: '5', occurred_at: '2026-12-22T16:36:00+09:00', title: 'LiteLLM 지연 발생', result: 'Slack 보냄', has_delivery_issue: false },
      { id: '4', occurred_at: '2026-12-22T14:58:00+09:00', title: 'api v1.4.2 배포 완료', result: 'Slack 보냄', has_delivery_issue: false },
      { id: '3', occurred_at: '2026-12-22T11:20:00+09:00', title: 'LiteLLM 지연 해소', result: '4분 만에 정상 · Slack 보냄', has_delivery_issue: false },
      { id: '2', occurred_at: '2026-12-22T11:16:00+09:00', title: 'LiteLLM 지연 발생', result: 'Slack 보냄', has_delivery_issue: false },
      { id: '1', occurred_at: '2026-12-21T15:00:00+09:00', title: 'RDS 저장 공간 테스트', result: '이메일 실패 후 재전송 성공', has_delivery_issue: true },
    ],
  }
}
