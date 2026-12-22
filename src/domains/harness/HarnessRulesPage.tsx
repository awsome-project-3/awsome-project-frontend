import { useState } from 'react'
import RuleCreatePanel from './RuleCreatePanel'
import RuleEditPanel from './RuleEditPanel'
import type { HarnessRule, RuleStage } from './types'
import { useHarnessRules } from './useHarnessRules'
import './HarnessRulesPage.css'

const STAGES: Record<RuleStage, string> = {
  PRE_CALL: '호출 전',
  POST_CALL: '호출 후',
  EXEC_LIMIT: '실행 제한',
}

type OpenPanel = { rule: HarnessRule; initialEnabled: boolean } | 'create' | null

export default function HarnessRulesPage() {
  const { rules, error, reload } = useHarnessRules()
  const [panel, setPanel] = useState<OpenPanel>(null)
  const close = () => setPanel(null)
  const saved = () => {
    close()
    reload()
  }

  return (
    <section className="harness-rules">
      <header>
        <h1>하네스 규칙</h1>
        <button type="button" className="rule-primary" disabled={!rules} onClick={() => setPanel('create')}>
          규칙 등록
        </button>
      </header>
      <p>규칙을 바꾸면 배포 없이 다음 요청부터 바로 적용되고 변경 이력에 남습니다.</p>

      {error && (
        <p className="rule-error" role="alert">
          {error}{' '}
          <button type="button" onClick={reload}>
            다시 시도
          </button>
        </p>
      )}
      {!rules && !error && <p>불러오는 중입니다.</p>}
      {rules?.length === 0 && <p>등록된 규칙이 없습니다.</p>}
      {rules && rules.length > 0 && (
        <div className="rule-table">
          <table>
            <thead>
              <tr>
                <th>규칙</th>
                <th>설명</th>
                <th>단계</th>
                <th>상태</th>
                <th>30일 차단 / 오탐</th>
                <th aria-label="수정" />
              </tr>
            </thead>
            <tbody>
              {rules.map((rule) => (
                <tr key={rule.id}>
                  <th scope="row">{rule.rule_code}</th>
                  <td>{rule.description}</td>
                  <td>{STAGES[rule.stage]}</td>
                  <td>
                    {/* 변경 사유가 필수라 바로 바꾸지 않고 수정 패널에서 저장 */}
                    <input
                      type="checkbox"
                      role="switch"
                      aria-label={`${rule.rule_code} 켜기`}
                      checked={rule.enabled}
                      onChange={() => setPanel({ rule, initialEnabled: !rule.enabled })}
                    />
                  </td>
                  <td>
                    {rule.blocked_count_30d} / {rule.false_positive_count_30d}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="rule-link"
                      onClick={() => setPanel({ rule, initialEnabled: rule.enabled })}
                    >
                      수정
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {panel === 'create' && rules && (
        <RuleCreatePanel
          registeredCodes={rules.map((rule) => rule.rule_code)}
          onClose={close}
          onSaved={saved}
        />
      )}
      {panel && panel !== 'create' && <RuleEditPanel {...panel} onClose={close} onSaved={saved} />}
    </section>
  )
}
