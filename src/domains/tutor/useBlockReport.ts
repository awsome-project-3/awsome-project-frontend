import { useEffect, useState } from 'react'
import { getBlockReport, reportBlock } from './api'
import type { BlockReport } from './types'

export function useBlockReport(eventId: number, reportId?: number | null) {
  const [report, setReport] = useState<BlockReport | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  // 새로고침 전에 신고한 차단이면 결과를 바로 표시
  useEffect(() => {
    if (!reportId) return
    let ignore = false
    getBlockReport(reportId)
      .then((result) => !ignore && setReport(result))
      .catch((caught: Error) => !ignore && setError(caught.message))
    return () => {
      ignore = true
    }
  }, [reportId])

  async function run(action: () => Promise<BlockReport>) {
    setPending(true)
    setError('')
    try {
      setReport(await action())
    } catch (caught) {
      setError((caught as Error).message)
    } finally {
      setPending(false)
    }
  }

  return {
    report,
    pending,
    error,
    submit: (reason: string) => run(() => reportBlock(eventId, reason)),
    refresh: () => report && run(() => getBlockReport(report.id)),
  }
}
