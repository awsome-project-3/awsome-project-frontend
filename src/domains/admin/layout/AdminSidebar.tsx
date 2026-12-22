import styles from './AdminLayout.module.css'
import { ADMIN_MENU, type AdminMenuKey } from './adminMenu'
import { AdminMenuIcon } from './AdminMenuIcon'

export function AdminSidebar({ activeMenu }: { activeMenu: AdminMenuKey }) {
  return (
    <nav aria-label="관리자 메뉴">
      <ul className={styles.menu}>
        {ADMIN_MENU.map(({ key, label, path }) => (
          <li key={key}>
            {path ? (
              <a href={path} className={styles.menuItem} aria-current={key === activeMenu ? 'page' : undefined}>
                <AdminMenuIcon menu={key} className={styles.menuIcon} />
                {label}
              </a>
            ) : (
              <span className={styles.menuItem} title="준비 중인 화면이에요">
                <AdminMenuIcon menu={key} className={styles.menuIcon} />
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
