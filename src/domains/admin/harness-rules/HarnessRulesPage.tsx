import { useState } from 'react'
import { Button } from '../../../components/Button'
import { Card } from '../../../components/Card'
import { DataTable } from '../../../components/DataTable'
import type { DataTableColumn } from '../../../components/DataTable'
import { Tag } from '../../../components/Tag'
import { AdminLayout } from '../layout/AdminLayout'
import styles from './harnessRules.module.css'
import { HarnessTabs } from './HarnessTabs'
import { RuleCreatePanel } from './RuleCreatePanel'
import { RuleEditPanel } from './RuleEditPanel'
import type { HarnessRule, RuleStage } from './types'
import { useHarnessRules } from './useHarnessRules'

const STAGES: Record<RuleStage, string> = {
  PRE_CALL: '호출 전',
  POST_CALL: '호출 후',
  EXEC_LIMIT: '실행 제한',
}

type OpenPanel = { rule: HarnessRule; initialEnabled: boolean } | 'create' | null

export function HarnessRulesPage() {
  const { rules, error, reload } = useHarnessRules()
  const [panel, setPanel] = useState<OpenPanel>(null)
  const close = () => setPanel(null)
  const saved = () => {
    close()
    reload()
  }

  const columns: DataTableColumn<HarnessRule>[] = [
    { key: 'rule_code', header: '규칙', render: (rule) => rule.rule_code },
    {
      key: 'description',
      header: '설명',
      width: '45%',
      render: (rule) => <span className={styles.description}>{rule.description}</span>,
    },
    { key: 'stage', header: '단계', render: (rule) => <Tag>{STAGES[rule.stage]}</Tag> },
    {
      key: 'enabled',
      header: '상태',
      render: (rule) => (
        // 변경 사유가 필수라 바로 바꾸지 않고 수정 패널에서 저장
        <input
          type="checkbox"
          role="switch"
          className={styles.switch}
          aria-label={`${rule.rule_code} 켜기`}
          checked={rule.enabled}
          onChange={() => setPanel({ rule, initialEnabled: !rule.enabled })}
        />
      ),
    },
    {
      key: 'counts',
      header: '30일 차단 / 오탐',
      render: (rule) => `${rule.blocked_count_30d} / ${rule.false_positive_count_30d}`,
    },
    {
      key: 'edit',
      header: '관리',
      render: (rule) => (
        <Button
          aria-label={`${rule.rule_code} 수정`}
          onClick={() => setPanel({ rule, initialEnabled: rule.enabled })}
        >
          수정
        </Button>
      ),
    },
  ]

  return (
    <AdminLayout activeMenu="harness-rules">
      <div className={styles.stack}>
        <header className={styles.toolbar}>
          <HarnessTabs current="하네스 규칙" />
          <Button variant="primary" disabled={!rules} onClick={() => setPanel('create')}>
            규칙 등록
          </Button>
        </header>

        {error && (
          <div className={styles.errorNotice} role="alert">
            <span>{error}</span>
            <Button onClick={reload}>다시 시도</Button>
          </div>
        )}
        {!rules && !error && (
          <p className={styles.loading} role="status">
            규칙을 불러오고 있어요
          </p>
        )}
        {rules && (
          <Card title="AI 튜터에 적용하는 규칙">
            <p className={styles.caption}>
              규칙을 바꾸면 배포 없이 다음 요청부터 바로 적용되고 변경 이력에 남아요.
            </p>
            <DataTable
              label="하네스 규칙"
              columns={columns}
              rows={rules}
              rowKey={(rule) => String(rule.id)}
              emptyText="등록된 규칙이 없어요"
            />
          </Card>
        )}
      </div>

      {panel === 'create' && rules && (
        <RuleCreatePanel
          registeredCodes={rules.map((rule) => rule.rule_code)}
          onClose={close}
          onSaved={saved}
        />
      )}
      {panel && panel !== 'create' && <RuleEditPanel {...panel} onClose={close} onSaved={saved} />}
    </AdminLayout>
  )
}
