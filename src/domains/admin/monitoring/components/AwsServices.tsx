import { Card } from '../../../../components/Card'
import { StatusBadge } from '../../../../components/StatusBadge'
import { Tag } from '../../../../components/Tag'
import { HEALTH, NO_VALUE } from '../format'
import styles from '../monitoring.module.css'
import type { AwsService } from '../types'
import { GrafanaButton } from './GrafanaButton'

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
            <GrafanaButton dashboard="awsome-aws">그래프 보기</GrafanaButton>
          </li>
        ))}
      </ul>
    </Card>
  )
}
