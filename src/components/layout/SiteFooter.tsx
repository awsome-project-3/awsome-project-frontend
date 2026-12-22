import logo from '../../assets/awsome_logo_stacked_light.png'
import styles from './SiteFooter.module.css'
import layout from './SiteLayout.module.css'

interface FooterItem {
  label: string
  /** 화면이 구현되면 경로 지정. 없으면 링크 없이 표시. */
  path?: string
}

const SECTIONS: readonly { title: string; items: readonly FooterItem[] }[] = [
  {
    title: 'AWSome',
    items: [{ label: '모든 강의' }, { label: '커뮤니티' }, { label: '수강 후기' }],
  },
  {
    title: '학습하기',
    items: [{ label: 'AI 튜터' }, { label: 'AI가 질문하기' }, { label: '모의시험' }],
  },
  {
    title: '내 학습',
    items: [{ label: '학습 진도' }, { label: '약점 단원' }, { label: '이의신청 내역' }],
  },
  {
    title: '고객센터',
    items: [{ label: '공지사항' }, { label: '자주 묻는 질문' }, { label: '문의하기' }],
  },
]

const POLICIES: readonly FooterItem[] = [{ label: '이용약관' }, { label: '개인정보처리방침' }]

function FooterLink({ item }: { item: FooterItem }) {
  return item.path ? <a href={item.path}>{item.label}</a> : <span title="준비 중인 화면이에요">{item.label}</span>
}

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`${layout.container} ${styles.main}`}>
        <div className={styles.brand}>
          <img src={logo} alt="AWSome" width={88} height={73} />
          <p>
            AI 튜터와 모의시험으로
            <br />
            AWS 자격증을 준비하는 학습 서비스
          </p>
        </div>
        <nav className={styles.sections} aria-label="서비스 안내">
          {SECTIONS.map((section) => (
            <div key={section.title}>
              <h2>{section.title}</h2>
              <ul>
                {section.items.map((item) => (
                  <li key={item.label}>
                    <FooterLink item={item} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className={styles.bottom}>
        <div className={`${layout.container} ${styles.bottomInner}`}>
          <ul className={styles.policies}>
            {POLICIES.map((item) => (
              <li key={item.label}>
                <FooterLink item={item} />
              </li>
            ))}
          </ul>
          <p>AWSome은 AWS 학습용 서비스입니다. Amazon Web Services의 공식 서비스가 아닙니다.</p>
          <p>© 2026 AWSome</p>
        </div>
      </div>
    </footer>
  )
}
