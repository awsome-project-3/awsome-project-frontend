import type { ReactNode } from 'react'
import styles from './appealReview.module.css'
import type { AppealReview } from './types'

interface AppealReviewColumnsProps {
  items: AppealReview[]
  emptyText: string
  selectedId: number | undefined
  onSelect: (id: number) => void
  /** 항목에 표시할 상태 */
  renderBadge: (review: AppealReview) => ReactNode
  /** 선택한 신청의 상세. 없으면 선택 안내 표시 */
  children: ReactNode
}

/** 왼쪽 신청 목록과 오른쪽 상세. 강사와 관리자 화면에서 사용 */
export function AppealReviewColumns({
  items,
  emptyText,
  selectedId,
  onSelect,
  renderBadge,
  children,
}: AppealReviewColumnsProps) {
  return (
    <div className={styles.columns}>
      {items.length === 0 ? (
        <p className={styles.placeholder}>{emptyText}</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={styles.item}
                aria-pressed={item.id === selectedId}
                onClick={() => onSelect(item.id)}
              >
                {renderBadge(item)}
                <span className={styles.itemStem}>{item.stem}</span>
                <span className={styles.caption}>
                  {item.student_name} · {item.chapter_title}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {children || <p className={styles.placeholder}>이의신청을 선택하면 내용을 볼 수 있어요</p>}
    </div>
  )
}
