import { useState } from 'react'
import { Card } from '../../../../components/Card'
import { DataTable, type DataTableColumn } from '../../../../components/DataTable'
import { SegmentedControl } from '../../../../components/SegmentedControl'
import { StatusBadge } from '../../../../components/StatusBadge'
import { ALARM } from '../format'
import styles from '../monitoring.module.css'
import type { Alarm } from '../types'

type AlarmFilter = 'all' | 'firing' | 'muted'

const COLUMNS: readonly DataTableColumn<Alarm>[] = [
  { key: 'name', header: '이름', width: '19.5%', render: (row) => row.name },
  { key: 'condition', header: '조건', width: '25%', render: (row) => row.condition },
  {
    key: 'value',
    header: '현재 값',
    width: '10.5%',
    render: (row) => <span className={row.state === 'firing' ? styles.errorText : undefined}>{row.current_value}</span>,
  },
  { key: 'state', header: '상태', width: '12.5%', render: (row) => <StatusBadge {...ALARM[row.state]} /> },
  { key: 'source', header: '출처', width: '15%', render: (row) => row.source },
  { key: 'channels', header: '알림 채널', render: (row) => row.channels.join(' · ') },
]

export function AlarmTable({ alarms }: { alarms: Alarm[] }) {
  const [filter, setFilter] = useState<AlarmFilter>('all')
  const countOf = (state: Alarm['state']) => alarms.filter((alarm) => alarm.state === state).length
  const options: { value: AlarmFilter; label: string }[] = [
    { value: 'all', label: `전체 ${alarms.length}` },
    { value: 'firing', label: `발생 중 ${countOf('firing')}` },
    { value: 'muted', label: `음소거 ${countOf('muted')}` },
  ]

  return (
    <Card
      title="알람"
      action={<SegmentedControl variant="tag" label="알람 상태" options={options} value={filter} onChange={setFilter} />}
    >
      <DataTable
        label="알람"
        columns={COLUMNS}
        rows={filter === 'all' ? alarms : alarms.filter((alarm) => alarm.state === filter)}
        rowKey={(row) => row.name}
        emptyText="해당하는 알람이 없어요"
      />
    </Card>
  )
}
