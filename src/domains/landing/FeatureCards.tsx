import { FeatureIllustration, type FeatureKey } from './FeatureIllustration'
import styles from './featureCards.module.css'

interface Feature {
  /** 그림 종류이자 이동할 소개 섹션의 id */
  key: FeatureKey
  title: string
  description: string
}

const FEATURES: readonly Feature[] = [
  { key: 'course', title: '단원별 강의', description: '시험 범위를 순서대로 배워요' },
  { key: 'tutor', title: 'AI 튜터', description: '막히면 바로 물어봐요' },
  { key: 'question', title: 'AI 질문', description: '단원마다 문제로 확인해요' },
  { key: 'exam', title: '모의시험', description: '실전처럼 풀고 점검해요' },
  { key: 'progress', title: '학습 진도', description: '어디까지 했는지 한눈에 봐요' },
  { key: 'appeal', title: '이의신청', description: '이상한 문제는 강사가 다시 봐요' },
]

/** 기능 카드 줄. 마우스를 올린 카드가 커지고, 누르면 해당 소개 섹션으로 이동 */
export function FeatureCards() {
  return (
    <ul className={styles.list} aria-label="서비스 기능">
      {FEATURES.map((feature) => (
        <li key={feature.key} className={styles.item}>
          <a href={`#${feature.key}`} className={styles.card} data-feature={feature.key}>
            <strong className={styles.title}>{feature.title}</strong>
            <span className={styles.description}>{feature.description}</span>
            <FeatureIllustration feature={feature.key} />
          </a>
        </li>
      ))}
    </ul>
  )
}
