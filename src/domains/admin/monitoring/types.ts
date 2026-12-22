/**
 * 모니터링 화면이 사용하는 응답 타입.
 * 백엔드 합의 전 프론트엔드 제안안이며, 합의 후 필드명을 맞춰 수정.
 * 시각은 ISO 8601 문자열, 비율은 0~100 기준 퍼센트.
 */
export type TimeRange = '15m' | '1h' | '6h' | '24h'
export type HealthStatus = 'ok' | 'delayed' | 'down'
export type MetricSource = 'Prometheus' | 'CloudWatch'

export interface MonitoringSummary {
  status: HealthStatus
  title: string
  detail: string
  acknowledged: boolean
}

export interface KeyMetric {
  key: string
  label: string
  value: number
  unit: string
  note: string
  status: HealthStatus
  /** 추이선용 값. 오래된 순서. */
  series: number[]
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
  | 'llm-providers'
  | 'lambda'

export interface TopologyNodeState {
  id: TopologyNodeId
  status: HealthStatus
  detail: string
}

export interface TrendSeries {
  name: string
  values: number[]
}

export interface Trend {
  key: string
  title: string
  source: MetricSource
  unit: string
  /** 범례의 현재 값 단위. 축 단위와 다를 때만 지정. */
  value_unit?: string
  threshold: number | null
  axis_max: number
  axis_ticks: number[]
  started_at: string
  ended_at: string
  series: TrendSeries[]
}

export interface ResourceUsage {
  key: string
  label: string
  percent: number
  threshold_percent: number
  /** 기준값 옆에 붙는 설명. 예: 노드 2대 */
  detail: string | null
  /** 사용량을 직접 보여 줄 때의 문구. 있으면 기준값 대신 표시. */
  usage_text: string | null
}

export interface TutorTrace {
  total_ms: number
  spans: { name: string; duration_ms: number }[]
}

export interface Workload {
  name: string
  status: HealthStatus
  ready_pods: number
  desired_pods: number
  cpu_percent: number
  memory_percent: number
  restarts_24h: number
  version: string
}

export interface ClusterStatus {
  ready_nodes: number
  total_nodes: number
  running_pods: number
  total_pods: number
  workloads: Workload[]
}

export type DeploymentStatus = 'synced' | 'deployed' | 'applied' | 'out_of_sync' | 'failed'

export interface Deployment {
  name: string
  version: string
  status: DeploymentStatus
  deployed_at: string
}

export interface AwsService {
  name: string
  status: HealthStatus
  metrics: { label: string; value: string }[]
}

export interface LlmCost {
  month_total_krw: number
  month_budget_krw: number
  month_forecast_krw: number
  daily: { date: string; cost_krw: number }[]
  by_feature: { name: string; cost_krw: number }[]
}

export interface ModelUsage {
  model: string
  share_percent: number
  error_percent: number
  p95_latency_ms: number
  status: HealthStatus
}

export interface HarnessStats {
  rules: { code: string; blocked: number; false_positive: number }[]
  suggestions: string[]
}

export type AlarmState = 'firing' | 'ok' | 'muted'

export interface Alarm {
  name: string
  condition: string
  current_value: string
  state: AlarmState
  source: MetricSource
  channels: string[]
}

export interface AlarmEvent {
  id: string
  occurred_at: string
  title: string
  result: string
  has_delivery_issue: boolean
}

export interface MonitoringOverview {
  generated_at: string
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
  model_request_count: number
  model_usage: ModelUsage[]
  harness: HarnessStats
  alarms: Alarm[]
  alarm_events: AlarmEvent[]
}
