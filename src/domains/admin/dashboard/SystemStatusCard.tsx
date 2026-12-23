import { Link } from 'react-router'
import { Card } from '../../../components/Card'
import { DataTable } from '../../../components/DataTable'
import type { DataTableColumn } from '../../../components/DataTable'
import { StatusBadge } from '../../../components/StatusBadge'
import { Tag } from '../../../components/Tag'
import { HEALTH } from '../monitoring/format'
import type { HealthStatus } from '../monitoring/types'
import styles from './dashboard.module.css'

interface ServiceStatus {
  name: string
  status: HealthStatus
  load: string
  version: string
}

/** 예시 값. 운영 환경의 지표를 수집하면 시스템 상태 API 값으로 교체. */
const SAMPLE_SERVICES: ServiceStatus[] = [
  { name: 'API (FastAPI)', status: 'ok', load: 'p95 120ms', version: 'v1.4.2' },
  { name: 'AI 튜터 (LangGraph)', status: 'ok', load: 'p95 1.9s', version: 'graph v3' },
  { name: 'RAG 검색', status: 'ok', load: 'p95 0.5s', version: '-' },
  { name: 'RDS PostgreSQL', status: 'ok', load: 'CPU 32%', version: '16.4' },
  { name: 'LiteLLM', status: 'delayed', load: '답변 검사 p95 4.8s', version: 'v1.52' },
]

const COLUMNS: readonly DataTableColumn<ServiceStatus>[] = [
  { key: 'name', header: '서비스', width: '34%', render: (row) => row.name },
  {
    key: 'status',
    header: '상태',
    width: '18%',
    render: (row) => <StatusBadge tone={HEALTH[row.status].tone} label={HEALTH[row.status].label} />,
  },
  { key: 'load', header: '지연·부하', width: '30%', render: (row) => row.load },
  { key: 'version', header: '버전', render: (row) => row.version },
]

export function SystemStatusCard() {
  return (
    <Card
      title="시스템 상태"
      action={
        <div className={styles.cardAction}>
          <Tag>예시 데이터</Tag>
          <Link className={styles.more} to="/admin/monitoring">
            시스템 상태 보기
          </Link>
        </div>
      }
    >
      <DataTable label="서비스별 상태 예시" columns={COLUMNS} rows={SAMPLE_SERVICES} rowKey={(row) => row.name} />
    </Card>
  )
}
