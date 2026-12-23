import { useCallback, useEffect, useState } from 'react'
import { getRules } from './api'
import type { HarnessRule } from './types'

export function useHarnessRules() {
  const [rules, setRules] = useState<HarnessRule[] | null>(null)
  const [error, setError] = useState('')

  const reload = useCallback(
    () =>
      getRules()
        .then((result) => {
          setRules(result)
          setError('')
        })
        .catch((caught: Error) => setError(caught.message)),
    [],
  )

  useEffect(() => {
    reload()
  }, [reload])

  return { rules, error, reload }
}
