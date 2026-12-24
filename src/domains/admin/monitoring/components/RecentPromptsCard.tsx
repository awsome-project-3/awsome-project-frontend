import { Card } from '../../../../components/Card'
import { formatDateTime } from '../format'
import styles from '../monitoring.module.css'
import { useRecentPrompts } from '../useRecentPrompts'

/** AWS와 관련 없는 질문을 찾아 하네스 규칙을 만들 때 참고하는 목록 */
export function RecentPromptsCard({ refreshKey }: { refreshKey: string }) {
  const { prompts, failed } = useRecentPrompts(refreshKey)

  return (
    <Card title="최근 사용자 질문">
      <p className={styles.description}>
        {failed ? '최신 질문을 불러오지 못했어요' : 'AI 튜터에 입력한 최근 50개 · 최신순'}
      </p>
      {prompts?.length === 0 && <p className={styles.description}>아직 입력한 질문이 없어요</p>}
      {prompts && prompts.length > 0 && (
        <ul className={styles.promptList} aria-label="최근 사용자 질문 목록" tabIndex={0}>
          {prompts.map((prompt) => (
            <li key={prompt.id}>
              <p>{prompt.content}</p>
              <time dateTime={prompt.created_at}>{formatDateTime(prompt.created_at)}</time>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}