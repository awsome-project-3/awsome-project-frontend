import styles from './SegmentedControl.module.css'

interface SegmentedControlProps<T extends string> {
  label: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  variant?: 'segment' | 'tag'
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  variant = 'segment',
}: SegmentedControlProps<T>) {
  return (
    <div className={`${styles.group} ${styles[variant]}`} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={styles.option}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
