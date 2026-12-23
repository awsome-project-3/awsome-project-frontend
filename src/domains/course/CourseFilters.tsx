import styles from './course.module.css'
import type { CourseCategory, CourseListParams, CourseSort } from './types'

const CATEGORIES: readonly { value: CourseCategory; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'basic', label: 'AWS 기본' },
  { value: 'certificate', label: '자격증' },
  { value: 'network', label: '네트워크' },
  { value: 'security', label: '보안' },
]

const SORTS: readonly { value: CourseSort; label: string }[] = [
  { value: 'popular', label: '인기순' },
  { value: 'latest', label: '최신순' },
]

interface CourseFiltersProps {
  value: CourseListParams
  onChange: (value: CourseListParams) => void
  /** 정렬·분류는 백엔드에 데이터가 생기기 전까지 모양만 표시. 검색은 항상 사용 가능 */
  filtersDisabled?: boolean
}

const PREPARING = '정렬과 분류는 준비 중이에요'

export function CourseFilters({ value, onChange, filtersDisabled = false }: CourseFiltersProps) {
  return (
    <fieldset className={styles.filters}>
      <legend className={styles.srOnly}>강의 검색과 필터</legend>
      <div className={styles.searchRow}>
        <label className={styles.search}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input
            type="search"
            aria-label="강의 검색"
            placeholder="배우고 싶은 강의를 검색해 보세요"
            maxLength={100}
            value={value.keyword}
            onChange={(e) => onChange({ ...value, keyword: e.target.value })}
          />
        </label>
        <select
          className={styles.sort}
          aria-label="정렬"
          disabled={filtersDisabled}
          title={filtersDisabled ? PREPARING : undefined}
          value={value.sort}
          onChange={(e) => onChange({ ...value, sort: e.target.value as CourseSort })}
        >
          {SORTS.map((sort) => (
            <option key={sort.value} value={sort.value}>
              {sort.label}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.categories}>
        {CATEGORIES.map((category) => (
          <button
            key={category.value}
            type="button"
            className={styles.category}
            aria-pressed={value.category === category.value}
            disabled={filtersDisabled}
            title={filtersDisabled ? PREPARING : undefined}
            onClick={() => onChange({ ...value, category: category.value })}
          >
            {category.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
