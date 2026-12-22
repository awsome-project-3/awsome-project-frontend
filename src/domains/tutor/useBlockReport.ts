import { useState } from 'react'
import { getBlockReport, reportBlock } from './api'
import type { BlockReport } from './types'

export function useBlockReport(eventId: number) {
  const [report, setReport] = useState<BlockReport | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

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
