import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, errorMessage } from '../../api/client'
import { Button } from '../../components/Button'
import { fetchBlockReport, reportBlock } from './api'
import { BlockReportResult } from './BlockReportResult'
import styles from './tutor.module.css'
import type { BlockReport } from './types'

interface BlockReportFormProps {
  eventId: number
  /** 이미 신고한 차단이면 신고 ID. 새로고침 후에도 결과 표시 */
  reportId?: number | null
}

/** 차단된 답변이 잘못 막혔을 때 강사에게 검토 요청 */
export function BlockReportForm({ eventId, reportId }: BlockReportFormProps) {
  const [report, setReport] = useState<BlockReport | null>(null)
  const [alreadyReported, setAlreadyReported] = useState(false)
  const [editing, setEditing] = useState(false)
  const [pending, setPending] = useState(false)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!reportId) return
    let ignore = false
    fetchBlockReport(reportId)
      .then((result) => !ignore && setReport(result))
      .catch((err: unknown) => !ignore && setError(errorMessage(err)))
    return () => {
      ignore = true
    }
  }, [reportId])

  async function run(action: () => Promise<BlockReport>) {
    setPending(true)
    setError(null)
    try {
      setReport(await action())
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) setAlreadyReported(true)
      else setError(errorMessage(err))
    } finally {
      setPending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void run(() => reportBlock(eventId, reason.trim()))
  }

  const errorText = error && (
    <p className={styles.error} role="alert">
      {error}
    </p>
  )

  if (report) {
    return (
      <>
        <BlockReportResult
          report={report}
          loading={pending}
          onRefresh={() => void run(() => fetchBlockReport(report.id))}
        />
        {errorText}
      </>
    )
  }
  if (alreadyReported) return <p className={styles.reportDone}>신고가 접수됐어요. 강사가 검토할 예정이에요.</p>
  if (reportId) return errorText || <p className={styles.reportDone}>신고 결과를 불러오고 있어요</p>
  if (!editing) {
    return (
      <button type="button" className={styles.chip} onClick={() => setEditing(true)}>
        잘못 차단됐다면 신고하기
      </button>
    )
  }
  return (
    <form className={styles.reportForm} onSubmit={handleSubmit}>
      <textarea
        required
        maxLength={1000}
        rows={2}
        placeholder="신고 사유를 입력해 주세요"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      {errorText}
      <div className={styles.reportActions}>
        <Button onClick={() => setEditing(false)}>취소</Button>
        <Button type="submit" variant="primary" disabled={pending || !reason.trim()}>
          신고
        </Button>
      </div>
    </form>
  )
}
