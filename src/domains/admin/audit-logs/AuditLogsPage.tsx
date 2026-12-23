import { useState } from 'react'
import { useApiQuery } from '../../../api/useApiQuery'
import { Button } from '../../../components/Button'
import { Card } from '../../../components/Card'
import { DataTable } from '../../../components/DataTable'
import type { DataTableColumn } from '../../../components/DataTable'
import { SegmentedControl } from '../../../components/SegmentedControl'
import { Tag } from '../../../components/Tag'
import { describeAudit } from '../dashboard/format'
import dashboard from '../dashboard/dashboard.module.css'
import type { AuditLog } from '../dashboard/types'
import { formatDateTime } from '../harness-events/format'
import styles from '../harness-events/harnessEvents.module.css'
import { AdminLayout } from '../layout/AdminLayout'
import { fetchAuditLogs } from './api'
import { AuditPanel } from './AuditPanel'
import { CATEGORIES, CATEGORY_OF, type AuditCategory } from './format'

const PERIODS = [
  { value: '7', label: '7일' },
  { value: '30', label: '30일' },
  { value: '90', label: '90일' },
  { value: '365', label: '1년' },
] as const
type Period = (typeof PERIODS)[number]['value']

const getActor = (log: AuditLog) => log.actor_name ?? '시스템'
const getKey = (log: AuditLog) => `${log.action} ${log.target} ${log.occurred_at}`

function AuditSummary({ logs }: { logs: AuditLog[] }) {
  const counts = Object.entries(CATEGORIES).map(([category, label]) => ({
    label,
    count: logs.filter((log) => CATEGORY_OF[log.action] === category).length,
  }))
  const max = Math.max(1, ...counts.map(({ count }) => count))

  return (
    <div className={styles.summary}>
      <Card title="활동 요약">
        <dl className={styles.stats}>
          <div>
            <dt>전체 작업</dt>
            <dd>{logs.length}건</dd>
          </div>
          <div>
            <dt>작업자</dt>
            <dd>{new Set(logs.map(getActor)).size}명</dd>
          </div>
          <div>
            <dt>값 변경</dt>
            <dd>{logs.filter((log) => log.after_value !== null).length}건</dd>
          </div>
        </dl>
      </Card>
      <Card title="분류별 작업">
        <ul className={styles.bars}>
          {counts.map(({ label, count }) => (
            <li key={label}>
              <span>{label}</span>
              <span className={styles.track}>
                <span style={{ width: `${(count / max) * 100}%` }} />
              </span>
              <span>{count}건</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

/** 관리자와 강사의 결정·변경 이력. 구성은 하네스 차단 기록 화면과 같음 */
export function AuditLogsPage() {
  const [period, setPeriod] = useState<Period>('30')
  const [category, setCategory] = useState<AuditCategory | ''>('')
  const [actor, setActor] = useState('')
  const [opened, setOpened] = useState<AuditLog | null>(null)
  const [reloads, setReloads] = useState(0)
  const { data, error } = useApiQuery(`audit-logs:${period}:${reloads}`, (signal) =>
    fetchAuditLogs(Number(period), signal),
  )

  const rows = data?.filter(
    (log) => (!category || CATEGORY_OF[log.action] === category) && (!actor || getActor(log) === actor),
  )
  const actors = [...new Set(data?.map(getActor))].sort()

  const columns: DataTableColumn<AuditLog>[] = [
    { key: 'time', header: '시각', width: '13%', render: (log) => formatDateTime(log.occurred_at) },
    { key: 'actor', header: '작업자', width: '13%', render: getActor },
    {
      key: 'category',
      header: '분류',
      width: '13%',
      render: (log) => <Tag>{CATEGORIES[CATEGORY_OF[log.action]]}</Tag>,
    },
    { key: 'action', header: '작업', width: '24%', render: describeAudit },
    {
      key: 'reason',
      header: '사유',
      render: (log) => <span className={styles.cellQuestion}>{log.reason || '-'}</span>,
    },
    {
      key: 'detail',
      header: '관리',
      width: '10%',
      render: (log) => <Button onClick={() => setOpened(log)}>자세히</Button>,
    },
  ]

  return (
    <AdminLayout activeMenu="audit-logs">
      <div className={styles.stack}>
        <h1 className={dashboard.title}>감사 로그</h1>

        {error && (
          <div className={styles.errorNotice} role="alert">
            <span>감사 로그를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.</span>
            <Button onClick={() => setReloads((count) => count + 1)}>다시 시도</Button>
          </div>
        )}
        {!data && !error && (
          <p className={styles.loading} role="status">
            감사 로그를 불러오고 있어요
          </p>
        )}
        {data && rows && (
          <>
            <AuditSummary logs={data} />
            <Card title="작업 기록">
              <div className={styles.filters}>
                <SegmentedControl label="조회 기간" options={PERIODS} value={period} onChange={setPeriod} />
                <select
                  aria-label="분류"
                  value={category}
                  onChange={(event) => setCategory(event.target.value as AuditCategory | '')}
                >
                  <option value="">모든 분류</option>
                  {Object.entries(CATEGORIES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <select aria-label="작업자" value={actor} onChange={(event) => setActor(event.target.value)}>
                  <option value="">모든 작업자</option>
                  {actors.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </div>
              <DataTable
                label="감사 로그"
                columns={columns}
                rows={rows}
                rowKey={getKey}
                emptyText="해당하는 기록이 없어요"
              />
              <p className={styles.caption}>최신순으로 최대 500건까지 보여요</p>
            </Card>
          </>
        )}
      </div>

      {opened && <AuditPanel key={getKey(opened)} log={opened} onClose={() => setOpened(null)} />}
    </AdminLayout>
  )
}
