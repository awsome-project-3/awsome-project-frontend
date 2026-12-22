import { Card } from '../../../../components/Card'
import { ExternalLink } from '../../../../components/ExternalLink'
import { EXTERNAL_LINKS } from '../externalLinks'
import { DEPLOYMENT, formatDeployedAt } from '../format'
import styles from '../monitoring.module.css'
import type { Deployment } from '../types'

interface DeploymentsProps {
  deployments: Deployment[]
  now: string
}

export function Deployments({ deployments, now }: DeploymentsProps) {
  return (
    <Card title="배포 버전" action={<ExternalLink href={EXTERNAL_LINKS.argocd}>Argo CD</ExternalLink>}>
      <ul>
        {deployments.map((deployment) => {
          const { tone, label } = DEPLOYMENT[deployment.status]
          return (
            <li key={deployment.name} className={styles.deployment}>
              <div>
                <strong>{deployment.name}</strong>
                <span>{deployment.version}</span>
              </div>
              <div className={styles.deploymentState}>
                <strong data-tone={tone}>{label}</strong>
                <span>{formatDeployedAt(deployment.deployed_at, now)}</span>
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
