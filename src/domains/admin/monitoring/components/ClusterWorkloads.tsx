import { Card } from '../../../../components/Card'
import { DataTable, type DataTableColumn } from '../../../../components/DataTable'
import { ProgressBar } from '../../../../components/ProgressBar'
import { StatusBadge } from '../../../../components/StatusBadge'
import { Tag } from '../../../../components/Tag'
import { HEALTH, NO_VALUE } from '../format'
import styles from '../monitoring.module.css'
import type { ClusterStatus, Workload } from '../types'

function UsageCell({ percent, label }: { percent: number | null; label: string }) {
  if (percent === null) return NO_VALUE
  return (
    <span className={styles.usageCell}>
      <ProgressBar percent={percent} label={label} />
      {percent}%
    </span>
  )
}

const COLUMNS: readonly DataTableColumn<Workload>[] = [
  { key: 'name', header: '서비스', width: '25%', render: (row) => row.name },
  { key: 'status', header: '상태', width: '12%', render: (row) => <StatusBadge {...HEALTH[row.status]} /> },
  { key: 'pods', header: '파드', width: '10%', render: (row) => `${row.ready_pods}/${row.desired_pods}` },
  { key: 'cpu', header: 'CPU', width: '15.5%', render: (row) => <UsageCell percent={row.cpu_percent} label={`${row.name} CPU`} /> },
  { key: 'memory', header: '메모리', width: '15.5%', render: (row) => <UsageCell percent={row.memory_percent} label={`${row.name} 메모리`} /> },
  { key: 'restarts', header: '재시작', width: '10%', render: (row) => row.restarts_24h },
  { key: 'version', header: '버전', render: (row) => row.version ?? NO_VALUE },
]

export function ClusterWorkloads({ cluster }: { cluster: ClusterStatus }) {
  return (
    <Card title="EKS 워크로드" action={<Tag>Prometheus</Tag>}>
      <p className={styles.description}>
        노드 {cluster.ready_nodes ?? '-'}/{cluster.total_nodes ?? '-'} 준비 · 파드 {cluster.running_pods ?? '-'}/
        {cluster.total_pods ?? '-'} 실행 · CPU는 예약량, 메모리는 상한 대비 · 재시작은 최근 24시간 기준
      </p>
      <DataTable label="EKS 워크로드" columns={COLUMNS} rows={cluster.workloads} rowKey={(row) => row.name} emptyText="워크로드 정보를 불러오지 못했어요" />
    </Card>
  )
}
