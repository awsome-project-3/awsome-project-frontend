import { useState } from 'react'
import { Card } from '../../../../components/Card'
import { DataTable, type DataTableColumn } from '../../../../components/DataTable'
import { SegmentedControl } from '../../../../components/SegmentedControl'
import { StatusBadge } from '../../../../components/StatusBadge'
import { ALARM, NO_VALUE } from '../format'
import styles from '../monitoring.module.css'
import type { Alarm } from '../types'

type AlarmFilter = 'all' | 'firing'

const COLUMNS: readonly DataTableColumn<Alarm>[] = [
  { key: 'name', header: '이름', width: '26%', render: (row) => row.name },
  { key: 'condition', header: '조건', width: '27%', render: (row) => row.condition },
  {
    key: 'value',
    header: '현재 값',
    width: '16%',
    render: (row) => <span className={row.state === 'firing' ? styles.errorText : undefined}>{row.current_value ?? NO_VALUE}</span>,
  },
  { key: 'state', header: '상태', width: '15%', render: (row) => <StatusBadge {...ALARM[row.state]} /> },
  { key: 'source', header: '출처', render: (row) => row.source },
]

export function AlarmTable({ alarms }: { alarms: Alarm[] }) {
  const [filter, setFilter] = useState<AlarmFilter>('all')
  const firing = alarms.filter((alarm) => alarm.state === 'firing')
  const options: { value: AlarmFilter; label: string }[] = [
    { value: 'all', label: `전체 ${alarms.length}` },
    { value: 'firing', label: `발생 중 ${firing.length}` },
  ]

  return (
    <Card
      title="알람"
      action={<SegmentedControl variant="tag" label="알람 상태" options={options} value={filter} onChange={setFilter} />}
    >
      <DataTable
        label="알람"
        columns={COLUMNS}
        rows={filter === 'all' ? alarms : firing}
        rowKey={(row) => row.name}
        emptyText="해당하는 알람이 없어요"
      />
    </Card>
  )
}
