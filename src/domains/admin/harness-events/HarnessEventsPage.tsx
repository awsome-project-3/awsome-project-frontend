import { useState } from 'react'
import { Button } from '../../../components/Button'
import { Card } from '../../../components/Card'
import { DataTable } from '../../../components/DataTable'
import type { DataTableColumn } from '../../../components/DataTable'
import { SegmentedControl } from '../../../components/SegmentedControl'
import { StatusBadge } from '../../../components/StatusBadge'
import { Tag } from '../../../components/Tag'
import { HarnessTabs } from '../harness-rules/HarnessTabs'
import { AdminLayout } from '../layout/AdminLayout'
import { EventPanel } from './EventPanel'
import { EventSummary } from './EventSummary'
import { formatDateTime, getResult, MODES, RESULTS } from './format'
import styles from './harnessEvents.module.css'
import type { EventResult, HarnessEvent } from './types'
import { useHarnessEvents } from './useHarnessEvents'

const RESULT_FILTERS = [
  { value: 'ALL', label: '전체' },
  { value: 'WAITING', label: RESULTS.WAITING.label },
  { value: 'FALSE_POSITIVE', label: RESULTS.FALSE_POSITIVE.label },
  { value: 'KEPT', label: RESULTS.KEPT.label },
] as const satisfies readonly { value: EventResult | 'ALL'; label: string }[]

export function HarnessEventsPage() {
  const { events, error, reload } = useHarnessEvents()
  const [result, setResult] = useState<EventResult | 'ALL'>('ALL')
  const [mode, setMode] = useState('')
  const [rule, setRule] = useState('')
  const [openId, setOpenId] = useState<number | null>(null)
  const opened = events?.find((event) => event.id === openId)

  const rows = events?.filter(
    (event) =>
      (result === 'ALL' || getResult(event) === result) &&
      (!mode || event.context === mode) &&
      (!rule || event.rule_code === rule),
  )
  const ruleCodes = [...new Set(events?.map((event) => event.rule_code))].sort()

  const columns: DataTableColumn<HarnessEvent>[] = [
    { key: 'time', header: '시각', render: (event) => formatDateTime(event.occurred_at) },
    { key: 'rule', header: '규칙', render: (event) => event.rule_code },
    { key: 'student', header: '학생', render: (event) => event.student_nickname },
    { key: 'mode', header: '모드', render: (event) => <Tag>{MODES[event.context]}</Tag> },
    {
      key: 'question',
      header: '질문',
      width: '40%',
      render: (event) => <span className={styles.cellQuestion}>{event.question}</span>,
    },
    {
      key: 'result',
      header: '결과',
      render: (event) => <StatusBadge {...RESULTS[getResult(event)]} />,
    },
    {
      key: 'detail',
      header: '관리',
      render: (event) => (
        <Button onClick={() => setOpenId(event.id)}>
          {getResult(event) === 'WAITING' ? '검토' : '자세히'}
        </Button>
      ),
    },
  ]

  return (
    <AdminLayout activeMenu="harness-rules">
      <div className={styles.stack}>
        <HarnessTabs current="하네스 차단 기록" />

        {error && (
          <div className={styles.errorNotice} role="alert">
            <span>{error}</span>
            <Button onClick={reload}>다시 시도</Button>
          </div>
        )}
        {!events && !error && (
          <p className={styles.loading} role="status">
            차단 기록을 불러오고 있어요
          </p>
        )}
        {events && rows && (
          <>
            <EventSummary events={events} />
            <Card title="AI 튜터가 차단한 질문">
              <div className={styles.filters}>
                <SegmentedControl
                  label="결과"
                  options={RESULT_FILTERS}
                  value={result}
                  onChange={setResult}
                />
                <select aria-label="모드" value={mode} onChange={(e) => setMode(e.target.value)}>
                  <option value="">모든 모드</option>
                  {Object.entries(MODES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <select aria-label="규칙" value={rule} onChange={(e) => setRule(e.target.value)}>
                  <option value="">모든 규칙</option>
                  {ruleCodes.map((code) => (
                    <option key={code}>{code}</option>
                  ))}
                </select>
              </div>
              <DataTable
                label="하네스 차단 기록"
                columns={columns}
                rows={rows}
                rowKey={(event) => String(event.id)}
                emptyText="해당하는 기록이 없어요"
              />
            </Card>
          </>
        )}
      </div>

      {opened && (
        <EventPanel
          key={opened.id}
          event={opened}
          onClose={() => setOpenId(null)}
          onChanged={reload}
        />
      )}
    </AdminLayout>
  )
}
