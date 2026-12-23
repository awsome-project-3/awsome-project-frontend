import { useCallback, useEffect, useState } from 'react'
import { getEvents } from './api'
import type { HarnessEvent } from './types'

export function useHarnessEvents() {
  const [events, setEvents] = useState<HarnessEvent[] | null>(null)
  const [error, setError] = useState('')

  const reload = useCallback(
    () =>
      getEvents()
        .then((result) => {
          setEvents(result)
          setError('')
        })
        .catch((caught: Error) => setError(caught.message)),
    [],
  )

  useEffect(() => {
    reload()
  }, [reload])

  return { events, error, reload }
}
