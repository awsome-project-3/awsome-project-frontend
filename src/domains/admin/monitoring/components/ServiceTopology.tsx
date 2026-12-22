import { Card } from '../../../../components/Card'
import { StatusBadge } from '../../../../components/StatusBadge'
import { HEALTH } from '../format'
import styles from '../monitoring.module.css'
import type { TopologyNodeId, TopologyNodeState } from '../types'

/** 인프라 구조는 화면에 고정하고, 상태와 설명만 API 값을 사용. */
const LAYOUT: Record<TopologyNodeId, { name: string; x: number; y: number; width: number }> = {
  cloudfront: { name: 'CloudFront', x: 1, y: 35, width: 147 },
  'frontend-s3': { name: 'S3 프론트', x: 1, y: 157, width: 147 },
  alb: { name: 'ALB', x: 199, y: 35, width: 141 },
  api: { name: 'FastAPI', x: 411, y: 35, width: 141 },
  mcp: { name: 'MCP', x: 603, y: 35, width: 143 },
  litellm: { name: 'LiteLLM', x: 603, y: 99, width: 143 },
  argocd: { name: 'Argo CD', x: 411, y: 168, width: 141 },
  prometheus: { name: 'Prometheus', x: 603, y: 168, width: 143 },
  rds: { name: 'RDS PostgreSQL', x: 827, y: 0, width: 222 },
  redis: { name: 'Redis', x: 827, y: 61, width: 222 },
  'llm-providers': { name: 'Bedrock · OpenAI', x: 827, y: 122, width: 222 },
  lambda: { name: 'Lambda 문서 처리', x: 827, y: 182, width: 222 },
}

const CONNECTIONS = [
  'M148 62H198',
  'M74 89V156',
  'M340 62H410',
  'M552 62H602',
  'M574 62V126H602',
  'M764 27H826',
  'M764 88H826',
  'M764 149H826',
]

export function ServiceTopology({ nodes }: { nodes: TopologyNodeState[] }) {
  return (
    <Card
      title="서비스 연결 상태"
      action={
        <div className={styles.legend}>
          {Object.values(HEALTH).map(({ tone, label }) => (
            <StatusBadge key={label} tone={tone} label={label} muted />
          ))}
        </div>
      }
    >
      <div className={styles.scrollX}>
        <div className={styles.topology}>
          <svg viewBox="0 -1 1050 238" className={styles.topologyLines} aria-hidden="true">
            <defs>
              <marker id="topology-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto">
                <path d="M0 0L8 4L0 8Z" />
              </marker>
            </defs>
            <rect x="392" y="0" width="372" height="236" rx="12" />
            {CONNECTIONS.map((path) => (
              <path key={path} d={path} markerEnd="url(#topology-arrow)" />
            ))}
          </svg>
          <span className={styles.clusterLabel}>EKS 클러스터 · 프라이빗 앱 서브넷</span>
          <ul>
            {nodes.map((node) => {
              const { name, x, y, width } = LAYOUT[node.id]
              return (
                <li
                  key={node.id}
                  className={styles.node}
                  data-status={node.status}
                  style={{ left: x, top: y, width }}
                >
                  <span className={styles.nodeName}>
                    <span className={styles.nodeDot} role="img" aria-label={HEALTH[node.status].label} />
                    {name}
                  </span>
                  <span className={styles.nodeDetail}>{node.detail}</span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </Card>
  )
}
