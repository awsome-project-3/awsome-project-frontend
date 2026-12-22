import { Link } from 'react-router'
import styles from './StudyLayout.module.css'
import { STUDY_MENU, type StudyMenuKey } from './studyMenu'
import { StudyMenuIcon } from './StudyMenuIcon'

export function StudySidebar({ activeMenu }: { activeMenu: StudyMenuKey }) {
  return (
    <nav aria-label="학습자 메뉴">
      <ul className={styles.menu}>
        {STUDY_MENU.map(({ key, label, path }) => (
          <li key={key}>
            {path ? (
              <Link to={path} className={styles.menuItem} aria-current={key === activeMenu ? 'page' : undefined}>
                <StudyMenuIcon menu={key} className={styles.menuIcon} />
                {label}
              </Link>
            ) : (
              <span className={styles.menuItem} title="준비 중인 화면이에요">
                <StudyMenuIcon menu={key} className={styles.menuIcon} />
                {label}
                <span className={styles.srOnly}> (준비 중)</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}
