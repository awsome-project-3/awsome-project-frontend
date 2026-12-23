import { Card } from '../../../../components/Card'
import { PanZoom } from '../../../../components/PanZoom'
import { StatusBadge } from '../../../../components/StatusBadge'
import { formatClock, HEALTH } from '../format'
import styles from '../monitoring.module.css'
import type { TopologyNodeId, TopologyNodeState } from '../types'

const WIDTH = 1050
const HEIGHT = 330
const NODE_HEIGHT = 54

interface Box {
  x: number
  y: number
  width: number
}

/** 실제 배포 구조. 위치는 화면에 고정하고, 상태와 설명만 API 값을 사용. */
const LAYOUT: Record<TopologyNodeId, Box & { name: string }> = {
  cloudfront: { name: 'CloudFront', x: 0, y: 66, width: 150 },
  'frontend-s3': { name: 'S3 프론트', x: 0, y: 206, width: 150 },
  alb: { name: 'ALB', x: 190, y: 66, width: 140 },
  api: { name: 'FastAPI', x: 402, y: 66, width: 150 },
  mcp: { name: 'MCP · AWS 문서', x: 602, y: 66, width: 168 },
  litellm: { name: 'LiteLLM', x: 602, y: 128, width: 168 },
  redis: { name: 'Redis', x: 402, y: 206, width: 150 },
  argocd: { name: 'Argo CD', x: 602, y: 206, width: 168 },
  prometheus: { name: 'Prometheus', x: 602, y: 268, width: 168 },
  rds: { name: 'RDS PostgreSQL', x: 846, y: 0, width: 190 },
  openai: { name: 'OpenAI', x: 846, y: 69, width: 190 },
  bedrock: { name: 'Bedrock Titan', x: 846, y: 138, width: 190 },
  lambda: { name: 'Lambda 문서 처리', x: 846, y: 207, width: 190 },
}

/** 상태를 측정하지 않는 저장소. Lambda를 실행하는 출발점 */
const CONTENT_BUCKET: Box = { x: 846, y: 276, width: 190 }

/** 선의 상태는 도착하는 서비스의 상태를 따름 */
const CONNECTIONS: { path: string; to: TopologyNodeId }[] = [
  { path: 'M150 93H189', to: 'alb' },
  { path: 'M75 120V205', to: 'frontend-s3' },
  { path: 'M330 93H401', to: 'api' },
  { path: 'M552 93H601', to: 'mcp' },
  { path: 'M577 93V155H601', to: 'litellm' },
  { path: 'M477 120V205', to: 'redis' },
  // API 파드에서 나가는 요청
  { path: 'M776 60H812V27H845', to: 'rds' },
  { path: 'M776 96H845', to: 'openai' },
  { path: 'M776 165H845', to: 'bedrock' },
  // S3 업로드 → Lambda → 임베딩, 저장
  { path: 'M941 276V262', to: 'lambda' },
  { path: 'M941 207V193', to: 'bedrock' },
  { path: 'M1036 234H1046V27H1037', to: 'rds' },
]

const toStyle = ({ x, y, width }: Box) => ({ left: x, top: y, width, height: NODE_HEIGHT })

interface ServiceTopologyProps {
  nodes: TopologyNodeState[]
  /** API 파드 수. 예: 2/2 */
  apiPods: string | null
  updatedAt: string
}

export function ServiceTopology({ nodes, apiPods, updatedAt }: ServiceTopologyProps) {
  const statusOf = new Map(nodes.map((node) => [node.id, node.status]))

  return (
    <Card
      title="서비스 연결 상태"
      action={
        <div className={styles.legend}>
          <time className={styles.updatedAt} dateTime={updatedAt}>
            {formatClock(updatedAt)} 기준
          </time>
          {Object.values(HEALTH).map(({ tone, label }) => (
            <StatusBadge key={label} tone={tone} label={label} muted />
          ))}
        </div>
      }
    >
      <PanZoom width={WIDTH} height={HEIGHT} label="서비스 연결 그림">
        <div className={styles.topology}>
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={styles.topologyLines} aria-hidden="true">

            <rect x="378" y="1" width="404" height="328" rx="12" />
            <rect className={styles.podGroup} x="390" y="34" width="386" height="156" rx="10" />
            {CONNECTIONS.map(({ path, to }, index) => (
              <g key={path} className={styles.connection} data-status={statusOf.get(to) ?? 'unknown'}>
                <marker id={`topology-arrow-${index}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
                  <path d="M0 0L8 4L0 8Z" />
                </marker>
                <path d={path} markerEnd={`url(#topology-arrow-${index})`} />
              </g>
            ))}
          </svg>
          <span className={styles.clusterLabel} style={{ left: 392, top: 10 }}>
            EKS 클러스터 · 프라이빗 앱 서브넷
          </span>
          <span className={styles.clusterLabel} style={{ left: 402, top: 42 }}>
            API 파드 {apiPods ?? ''}
          </span>
          <ul>
            {nodes.map((node) => {
              const { name, ...box } = LAYOUT[node.id]
              return (
                <li key={node.id} className={styles.node} data-status={node.status} style={toStyle(box)}>
                  <span className={styles.nodeName}>
                    <span className={styles.nodeDot} role="img" aria-label={HEALTH[node.status].label} />
                    {name}
                  </span>
                  <span className={styles.nodeDetail} title={node.detail}>
                    {node.detail}
                  </span>
                </li>
              )
            })}
            <li className={styles.node} data-status="ok" style={toStyle(CONTENT_BUCKET)}>
              <span className={styles.nodeName}>S3 학습 자료</span>
              <span className={styles.nodeDetail}>업로드하면 Lambda 실행</span>
            </li>
          </ul>
        </div>
      </PanZoom>
    </Card>
  )
}
