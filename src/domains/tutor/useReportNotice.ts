import { useCallback, useState } from 'react'
import { loadSeenReports, saveSeenReports } from './tutorStorage'
import type { BlockReport } from './types'

// 시험이 끝나 답변이 공개되면 한 번 더 알리도록 답변 상태까지 포함
const resultKey = (report: BlockReport) => `${report.id}:${report.decision?.answer_status ?? 'NONE'}`

/** 검토가 끝났지만 학생이 아직 보지 않은 신고 */
export function useReportNotice() {
  const [reports, setReports] = useState<Record<number, BlockReport>>({})
  const [seen, setSeen] = useState(loadSeenReports)

  const update = useCallback(
    (report: BlockReport) => setReports((prev) => ({ ...prev, [report.id]: report })),
    [],
  )

  function markSeen(report: BlockReport) {
    const saved = loadSeenReports()
    if (!report.decision || saved.includes(resultKey(report))) return
    const next = [...saved, resultKey(report)]
    setSeen(next)
    saveSeenReports(next)
  }

  const unseen = Object.values(reports).filter(
    (report) => report.decision && !seen.includes(resultKey(report)),
  )
  return { unseen, update, markSeen }
}
