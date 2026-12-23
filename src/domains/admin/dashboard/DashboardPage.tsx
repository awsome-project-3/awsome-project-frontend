import { useState } from 'react'
import { Link } from 'react-router'
import { useApiQuery } from '../../../api/useApiQuery'
import { Button } from '../../../components/Button'
import { Card } from '../../../components/Card'
import { AdminLayout } from '../layout/AdminLayout'
import { formatEventAt } from '../monitoring/format'
import { fetchDashboard } from './api'
import styles from './dashboard.module.css'
import { DashboardStats } from './DashboardStats'
import {
  countCalls,
  describeAudit,
  formatPercent,
  formatToday,
  formatUsd,
  getFeatureName,
  getModelName,
  toPercent,
} from './format'
import { SystemStatusCard } from './SystemStatusCard'
import type { AiUsage, AuditItem, CostSummary, Dashboard } from './types'

function Bar({ percent }: { percent: number }) {
  return (
    <span className={styles.bar} aria-hidden="true">
      <span style={{ width: `${Math.min(100, percent)}%` }} />
    </span>
  )
}

function ModelShareCard({ usage }: { usage: AiUsage[] }) {
  const total = countCalls(usage)
  return (
    <Card title="모델별 호출 비중 (오늘)">
      {usage.length === 0 ? (
        <p className={styles.empty}>오늘은 아직 AI를 호출하지 않았어요</p>
      ) : (
        <>
          <ul className={styles.models}>
            {usage.map((item) => {
              const percent = toPercent(item.request_count, total)
              return (
                <li key={`${item.feature} ${item.model}`}>
                  <span>
                    {getModelName(item.model)}
                    <small>{getFeatureName(item.feature)}</small>
                  </span>
                  <Bar percent={percent} />
                  <strong>{formatPercent(percent)}</strong>
                </li>
              )
            })}
          </ul>
          <p className={styles.caption}>총 {total.toLocaleString()}회 · LiteLLM 경유</p>
        </>
      )}
    </Card>
  )
}

function AuditCard({ logs, now }: { logs: AuditItem[]; now: string }) {
  return (
    <Card
      title="최근 감사 로그"
      action={
        <Link className={styles.more} to="/admin/audit-logs">
          감사 로그 보기 ›
        </Link>
      }
    >
      {logs.length === 0 ? (
        <p className={styles.empty}>아직 기록이 없어요</p>
      ) : (
        <ul className={styles.audits}>
          {logs.map((log) => (
            <li key={`${log.action} ${log.target} ${log.occurred_at}`}>
              <time dateTime={log.occurred_at}>{formatEventAt(log.occurred_at, now)}</time>
              <strong>{log.actor_name ?? '시스템'}</strong>
              <span>{describeAudit(log)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function BudgetCard({ cost }: { cost: CostSummary }) {
  const percent = toPercent(Number(cost.month_usd), Number(cost.month_budget_usd))
  return (
    <Card title="월 예산">
      <p className={styles.budget}>
        <strong>{formatUsd(cost.month_usd)}</strong> / {formatUsd(cost.month_budget_usd)}
      </p>
      <Bar percent={percent} />
      <p className={styles.caption}>
        예산의 {formatPercent(percent)} 사용 · 이 속도면 월말 예상 {formatUsd(cost.month_forecast_usd)}
      </p>
      <p className={styles.caption}>
        {cost.recorded_from
          ? `${Number(cost.recorded_from.slice(5, 7))}월 ${Number(cost.recorded_from.slice(8))}일부터 기록한 금액이에요`
          : '이번 달에 기록한 AI 비용이 없어요'}
      </p>
    </Card>
  )
}

function RulesCard({ harness }: { harness: Dashboard['harness'] }) {
  return (
    <Card
      title="하네스 규칙 요약"
      action={
        <Link className={styles.more} to="/admin/harness-rules">
          하네스 규칙 보기 ›
        </Link>
      }
    >
      <dl className={styles.pairs}>
        <div>
          <dt>켜진 규칙</dt>
          <dd>
            {harness.enabled_rules} / {harness.total_rules}
          </dd>
        </div>
        <div>
          <dt>30일 차단</dt>
          <dd>{harness.blocked_30d.toLocaleString()}건</dd>
        </div>
        <div>
          <dt>30일 오탐 확정</dt>
          <dd>{harness.false_positive_30d.toLocaleString()}건</dd>
        </div>
      </dl>
    </Card>
  )
}

function AlertCard({ waiting }: { waiting: Dashboard['waiting'] }) {
  const alerts = [
    { text: '차단 신고', count: waiting.block_reports, path: '/admin/harness-events' },
    { text: '문항 정정 요청', count: waiting.question_corrections, path: '/admin/question-corrections' },
  ].filter(({ count }) => count > 0)

  return (
    <Card title="알림">
      {alerts.length === 0 ? (
        <p className={styles.empty}>처리할 일이 없어요</p>
      ) : (
        <ul className={styles.alerts}>
          {alerts.map(({ text, count, path }) => (
            <li key={path}>
              <Link to={path}>
                {text} {count}건이 결정을 기다려요
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

/** 관리자 로그인 후 첫 화면. */
export function DashboardPage() {
  const [reloads, setReloads] = useState(0)
  const { status, data } = useApiQuery(`admin-dashboard ${reloads}`, fetchDashboard)

  return (
    <AdminLayout activeMenu="operations">
      <div className={styles.page}>
        <header>
          <h1 className={styles.title}>관리자 대시보드</h1>
          {data && <p className={styles.caption}>{formatToday(data.generated_at)}</p>}
        </header>

        {status === 'loading' && (
          <p className={styles.notice} role="status">
            현황을 불러오고 있어요
          </p>
        )}
        {status === 'error' && (
          <div className={styles.notice} role="alert">
            <p>현황을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.</p>
            <Button onClick={() => setReloads((count) => count + 1)}>다시 시도</Button>
          </div>
        )}
        {data && (
          <>
            <DashboardStats data={data} />
            <div className={styles.columns}>
              <div className={styles.stack}>
                <SystemStatusCard />
                <ModelShareCard usage={data.ai_usage} />
                <AuditCard logs={data.audit_logs} now={data.generated_at} />
              </div>
              <div className={styles.stack}>
                <BudgetCard cost={data.cost} />
                <RulesCard harness={data.harness} />
                <AlertCard waiting={data.waiting} />
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  )
}
