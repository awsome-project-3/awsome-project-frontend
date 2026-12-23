import { Card } from '../../../../components/Card'
import { ExternalLink } from '../../../../components/ExternalLink'
import { StatusBadge } from '../../../../components/StatusBadge'
import { Tag } from '../../../../components/Tag'
import { EXTERNAL_LINKS } from '../externalLinks'
import { HEALTH, NO_VALUE } from '../format'
import styles from '../monitoring.module.css'
import type { AwsService } from '../types'

export function AwsServices({ services }: { services: AwsService[] }) {
  return (
    <Card title="AWS 서비스" action={<Tag>CloudWatch · Redis</Tag>}>
      <ul className={styles.awsGrid}>
        {services.map((service) => (
          <li key={service.name} className={styles.awsService}>
            <div className={styles.keyValue}>
              <h3>{service.name}</h3>
              <StatusBadge {...HEALTH[service.status]} />
            </div>
            {service.metrics.map((metric) => (
              <div key={metric.label} className={styles.keyValue}>
                <span>{metric.label}</span>
                <strong>{metric.value ?? NO_VALUE}</strong>
              </div>
            ))}
            <ExternalLink href={EXTERNAL_LINKS.cloudwatch}>로그 보기</ExternalLink>
          </li>
        ))}
      </ul>
    </Card>
  )
}
