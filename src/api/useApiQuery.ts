import { useEffect, useState } from 'react'
import { ApiError } from './client'

export type QueryState<T> =
  | { status: 'loading'; data?: undefined; error?: undefined }
  | { status: 'success'; data: T; error?: undefined }
  | { status: 'error'; data?: undefined; error: ApiError | Error }

type Entry<T> = { key: string; state: QueryState<T> }

/**
 * 조회 API 호출 상태. `key`가 바뀌면 이전 요청을 취소하고 다시 호출.
 * `key`가 null이면 호출하지 않음
 */
export function useApiQuery<T>(
  key: string | null,
  fetcher: (signal: AbortSignal) => Promise<T>,
): QueryState<T> {
  const [entry, setEntry] = useState<Entry<T> | null>(null)

  useEffect(() => {
    if (key === null) return
    const controller = new AbortController()
    fetcher(controller.signal)
      .then((data) => setEntry({ key, state: { status: 'success', data } }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const err = error instanceof Error ? error : new Error(String(error))
        setEntry({ key, state: { status: 'error', error: err } })
      })
    return () => controller.abort()
    // fetcher는 key로 식별. 호출부의 인라인 함수 때문에 재요청하지 않도록 제외
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  if (key === null || entry?.key !== key) return { status: 'loading' }
  return entry.state
}
