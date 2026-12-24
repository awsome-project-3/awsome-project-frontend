import { Button } from '../../../components/Button'
import { AdminLayout } from '../layout/AdminLayout'
import { AlarmHistory } from './components/AlarmHistory'
import { AlarmTable } from './components/AlarmTable'
import { AwsServices } from './components/AwsServices'
import { ClusterWorkloads } from './components/ClusterWorkloads'
import { Deployments } from './components/Deployments'
import { HarnessChart } from './components/HarnessChart'
import { KeyMetrics } from './components/KeyMetrics'
import { LlmCostCard } from './components/LlmCostCard'
import { ModelUsageCard } from './components/ModelUsageCard'
import { MonitoringToolbar } from './components/MonitoringToolbar'
import { RecentPromptsCard } from './components/RecentPromptsCard'
import { ResourceGauges } from './components/ResourceGauges'
import { ServiceTopology } from './components/ServiceTopology'
import { SummaryBanner } from './components/SummaryBanner'
import { TrendChart } from './components/TrendChart'
import { RANGE_LABELS } from './format'
import styles from './monitoring.module.css'
import { useMonitoring } from './useMonitoring'

export function MonitoringPage() {
  const monitoring = useMonitoring()
  const { data, error, reload } = monitoring
  const api = data?.cluster.workloads.find((workload) => workload.name.startsWith('api'))
  const apiPods = api ? `${api.ready_pods}/${api.desired_pods}` : null

  return (
    <AdminLayout activeMenu="monitoring">
      <div className={styles.stack}>
        <MonitoringToolbar
          range={monitoring.range}
          onRangeChange={monitoring.setRange}
          autoRefresh={monitoring.autoRefresh}
          onToggleAutoRefresh={monitoring.toggleAutoRefresh}
        />

        {error === 'load' && (
          <div className={styles.errorNotice} role="alert">
            <span>
              {data
                ? '최신 지표를 불러오지 못했어요. 마지막으로 받은 값을 보여 드려요.'
                : '지표를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.'}
            </span>
            <Button onClick={reload}>다시 시도</Button>
          </div>
        )}


        {!data && !error && (
          <p className={styles.loading} role="status">
            지표를 불러오고 있어요
          </p>
        )}

        {data && (
          <>
            {data.summary.status !== 'ok' && (
              <SummaryBanner
                summary={data.summary}
                acknowledged={monitoring.acknowledged}
                onAcknowledge={monitoring.acknowledge}
              />
            )}
            <KeyMetrics metrics={data.key_metrics} />
            <ServiceTopology nodes={data.topology} apiPods={apiPods} updatedAt={data.generated_at} />
            <div className={styles.columns3}>
              {data.trends.map((trend) => (
                <TrendChart key={trend.key} trend={trend} />
              ))}
            </div>
            <div className={styles.columnsWide}>
              <ResourceGauges resources={data.resources} />
              <RecentPromptsCard refreshKey={data.generated_at} />
            </div>
            <div className={styles.columnsWide}>
              <ClusterWorkloads cluster={data.cluster} />
              <Deployments deployments={data.deployments} now={data.generated_at} />
            </div>
            <AwsServices services={data.aws_services} />
            <div className={styles.columns3}>
              <LlmCostCard cost={data.llm_cost} now={data.generated_at} />
              <ModelUsageCard models={data.model_usage} requestCount={data.model_request_count} period={RANGE_LABELS[monitoring.range]} />
              <HarnessChart rules={data.harness_rules} />
            </div>
            <div className={styles.columnsWide}>
              <AlarmTable alarms={data.alarms} />
              <AlarmHistory events={data.alarm_events} now={data.generated_at} />
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  )
}
