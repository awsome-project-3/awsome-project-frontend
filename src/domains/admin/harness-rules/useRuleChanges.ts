import { useEffect, useState } from 'react'
import { getRuleChanges } from './api'
import type { HarnessRuleChange } from './types'

export function useRuleChanges(ruleId: number) {
  const [changes, setChanges] = useState<HarnessRuleChange[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    getRuleChanges(ruleId)
      .then((result) => !ignore && setChanges(result))
      .catch((caught: Error) => !ignore && setError(caught.message))
    return () => {
      ignore = true
    }
  }, [ruleId])

  return { changes, error }
}
