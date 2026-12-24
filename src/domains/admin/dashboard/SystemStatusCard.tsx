import { Link } from 'react-router'
import { Card } from '../../../components/Card'
import { DataTable } from '../../../components/DataTable'
import type { DataTableColumn } from '../../../components/DataTable'
import { StatusBadge } from '../../../components/StatusBadge'
import { formatClock, HEALTH } from '../monitoring/format'
import type { ServiceSummary } from '../monitoring/types'
import { useMonitoring } from '../monitoring/useMonitoring'
import styles from './dashboard.module.css'

const COLUMNS: readonly DataTableColumn<ServiceSummary>[] = [
  { key: 'name', header: '서비스', width: '34%', render: (row) => row.name },
  {
    key: 'status',
    header: '상태',
    width: '18%',
    render: (row) => <StatusBadge tone={HEALTH[row.status].tone} label={HEALTH[row.status].label} />,
  },
  { key: 'load', header: '응답 시간·부하', width: '27%', render: (row) => row.load ?? '최근 호출 없음' },
  { key: 'version', header: '버전', render: (row) => row.version ?? '-' },
]

/** 시스템 상태 화면과 같은 API의 핵심 서비스 요약. 15초마다 갱신 */
export function SystemStatusCard() {
  const { data, error } = useMonitoring()

  return (
    <Card
      title="시스템 상태"
      action={
        <Link className={styles.more} to="/admin/monitoring">
          시스템 상태 보기 ›
        </Link>
      }
    >
      {data ? (
        <>
          <DataTable label="서비스별 상태" columns={COLUMNS} rows={data.services} rowKey={(row) => row.name} />
          <p className={styles.caption} role={error ? 'alert' : undefined}>
            {formatClock(data.generated_at)} 기준 · 응답 시간은 최근 24시간 동안 100번 중 95번이 끝난 시간
            {error && ' · 최신 값을 불러오지 못했어요'}
          </p>
        </>
      ) : (
        <p className={styles.empty} role={error ? 'alert' : 'status'}>
          {error ? '시스템 상태를 불러오지 못했어요' : '시스템 상태를 불러오고 있어요'}
        </p>
      )}
    </Card>
  )
}
