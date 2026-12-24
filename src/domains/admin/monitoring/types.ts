/**
 * GET /api/admin/monitoring/overview 응답 타입.
 * 시각은 ISO 8601 문자열, 비율은 0~100 기준 퍼센트. 조회하지 못한 값은 null.
 */
export type TimeRange = '15m' | '1h' | '6h' | '24h'
export type HealthStatus = 'ok' | 'delayed' | 'down' | 'unknown'
export type MetricSource = 'Prometheus' | 'CloudWatch'

export interface MonitoringSummary {
  status: HealthStatus
  title: string
  detail: string
}

export interface KeyMetric {
  key: string
  label: string
  value: number | null
  unit: string
  note: string
  status: HealthStatus
  /** 추이선용 값. 오래된 순서. */
  series: (number | null)[]
}

export type TopologyNodeId =
  | 'cloudfront'
  | 'frontend-s3'
  | 'alb'
  | 'api'
  | 'mcp'
  | 'litellm'
  | 'argocd'
  | 'prometheus'
  | 'rds'
  | 'redis'
  | 'openai'
  | 'bedrock'
  | 'lambda'

export interface TopologyNodeState {
  id: TopologyNodeId
  status: HealthStatus
  detail: string
}

export interface TrendSeries {
  name: string
  values: (number | null)[]
}

export interface Trend {
  key: string
  title: string
  /** 그래프가 무엇을 뜻하는지 설명 */
  description?: string
  source: MetricSource
  unit: string
  /** 범례의 현재 값 단위. 축 단위와 다를 때만 지정. */
  value_unit: string | null
  threshold: number | null
  started_at: string
  ended_at: string
  series: TrendSeries[]
}

export interface ResourceUsage {
  key: string
  label: string
  percent: number | null
  threshold_percent: number
  /** 기준값 옆에 붙는 설명. 예: 노드 2대 */
  detail: string | null
  /** 사용량을 직접 보여 줄 때의 문구. 있으면 기준값 대신 표시. */
  usage_text: string | null
}

/** 질문 1건의 평균. 조회 기간에 질문이 없으면 total_ms가 null */
export interface TutorTrace {
  question_count: number | null
  total_ms: number | null
  spans: { name: string; duration_ms: number }[]
}

export interface Workload {
  name: string
  status: HealthStatus
  ready_pods: number
  desired_pods: number
  cpu_percent: number | null
  memory_percent: number | null
  restarts_24h: number
  version: string | null
}

export interface ClusterStatus {
  ready_nodes: number | null
  total_nodes: number | null
  running_pods: number | null
  total_pods: number | null
  workloads: Workload[]
}

export type DeploymentStatus = 'synced' | 'applied' | 'out_of_sync' | 'unknown'

export interface Deployment {
  name: string
  version: string
  status: DeploymentStatus
  deployed_at: string | null
}

export interface AwsService {
  name: string
  status: HealthStatus
  metrics: { label: string; value: string | null }[]
}

/** 백엔드의 Decimal은 문자열로 전달 */
export interface LlmCost {
  month_total_usd: string
  month_budget_usd: string
  month_forecast_usd: string
  daily: { date: string; cost_usd: string }[]
  by_feature: { name: string; cost_usd: string }[]
}

export interface ModelUsage {
  model: string
  share_percent: number
  error_percent: number | null
  p95_latency_ms: number | null
  status: HealthStatus
}

export interface HarnessRuleStat {
  code: string
  blocked: number
  false_positive: number
}

export type AlarmState = 'firing' | 'ok' | 'unknown'

export interface Alarm {
  name: string
  condition: string
  current_value: string | null
  state: AlarmState
  source: MetricSource
  critical: boolean
}

export interface AlarmEvent {
  id: string
  occurred_at: string
  title: string
  result: string
}

/** 운영 대시보드 카드에 표시하는 핵심 서비스 */
export interface ServiceSummary {
  name: string
  status: HealthStatus
  /** 최근 24시간 p95 또는 CPU. 호출이 없으면 null */
  load: string | null
  version: string | null
}

export interface MonitoringOverview {
  generated_at: string
  services: ServiceSummary[]
  summary: MonitoringSummary
  key_metrics: KeyMetric[]
  topology: TopologyNodeState[]
  trends: Trend[]
  resources: ResourceUsage[]
  tutor_trace: TutorTrace
  cluster: ClusterStatus
  deployments: Deployment[]
  aws_services: AwsService[]
  llm_cost: LlmCost
  model_request_count: number | null
  model_usage: ModelUsage[]
  harness_rules: HarnessRuleStat[]
  alarms: Alarm[]
  alarm_events: AlarmEvent[]
}

/** AI 튜터에 입력한 질문. 작성자 정보는 없음 */
export interface RecentPrompt {
  id: number
  content: string
  created_at: string
}
