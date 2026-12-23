import { useState } from 'react'

export function useSaveRule(onSaved: () => void) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function save(action: () => Promise<unknown>) {
    setPending(true)
    setError('')
    try {
      await action()
      onSaved()
    } catch (caught) {
      setError((caught as Error).message)
      setPending(false)
    }
  }

  return { pending, error, save }
}
