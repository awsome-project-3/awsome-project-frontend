import styles from './featureVisuals.module.css'

// 소개 섹션에 넣는 예시 화면. 실제 데이터가 아니라 설명용 그림이므로 화면 낭독기에서는 제외

export function CourseVisual() {
  const sections = ['VPC와 서브넷', '보안 그룹과 NACL', 'NAT 게이트웨이', 'VPC 엔드포인트']
  return (
    <div className={`${styles.stage} ${styles.warm}`} aria-hidden="true">
      <div className={styles.window}>
        <p className={styles.caption}>3단원</p>
        <p className={styles.windowTitle}>네트워크 설계</p>
        <ul className={styles.sectionList}>
          {sections.map((name, index) => (
            <li key={name} data-state={index < 2 ? 'done' : index === 2 ? 'current' : undefined}>
              <i />
              {name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function TutorVisual() {
  return (
    <div className={`${styles.stage} ${styles.blue}`} aria-hidden="true">
      <div className={styles.chat}>
        <p className={styles.question}>S3 버킷을 비공개로 두고 CloudFront로만 열 수 있나요?</p>
        <div className={styles.answer}>
          <p>
            네. <b>원본 액세스 제어(OAC)</b>를 설정하면 CloudFront를 거친 요청만 허용할 수 있어요.
          </p>
          <span className={styles.source}>근거 · S3 보안</span>
        </div>
      </div>
    </div>
  )
}

export function QuestionVisual() {
  const options = ['Amazon EBS', 'Amazon EFS', '인스턴스 스토어', 'S3 Glacier']
  return (
    <div className={`${styles.stage} ${styles.navy}`} aria-hidden="true">
      <div className={styles.window}>
        <p className={styles.caption}>AI 질문 · 스토리지</p>
        <p className={styles.quiz}>여러 가용 영역의 EC2가 함께 쓰는 파일 스토리지는?</p>
        <ol className={styles.options}>
          {options.map((name, index) => (
            <li key={name} data-correct={index === 1 || undefined}>
              <i>{index + 1}</i>
              {name}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export function ExamVisual() {
  return (
    <div className={`${styles.panel} ${styles.warm}`} aria-hidden="true">
      <div className={styles.window}>
        <div className={styles.examHead}>
          <p className={styles.windowTitle}>모의시험</p>
          <span className={styles.timer}>남은 시간 42:18</span>
        </div>
        <div className={styles.numbers}>
          {Array.from({ length: 20 }, (_, index) => (
            <i key={index} data-state={index < 12 ? 'done' : index === 12 ? 'current' : undefined}>
              {index + 1}
            </i>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ProgressVisual() {
  const chapters = [
    { name: '컴퓨팅', rate: 92 },
    { name: '스토리지', rate: 78 },
    { name: '네트워크', rate: 45, weak: true },
    { name: '보안', rate: 84 },
  ]
  return (
    <div className={`${styles.panel} ${styles.green}`} aria-hidden="true">
      <div className={styles.window}>
        <p className={styles.windowTitle}>단원별 정답률</p>
        <ul className={styles.rates}>
          {chapters.map((chapter) => (
            <li key={chapter.name} data-weak={chapter.weak}>
              <span>{chapter.name}</span>
              <span className={styles.track}>
                <i style={{ width: `${chapter.rate}%` }} />
              </span>
              <b>{chapter.weak ? '약점' : `${chapter.rate}%`}</b>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
