import { useState } from 'react'
import { useNavigate } from 'react-router'
import { errorMessage } from '../../api/client'
import { startPracticeSet } from './api'

/** 단원의 문제 풀이를 시작하고 풀이 화면으로 이동. 풀던 문제가 있으면 이어서 풀기 */
export function useStartPractice() {
  const navigate = useNavigate()
  const [startingId, setStartingId] = useState<number | null>(null)
  const [startError, setStartError] = useState<string | null>(null)

  async function start(chapterId: number) {
    setStartingId(chapterId)
    setStartError(null)
    try {
      const set = await startPracticeSet(chapterId)
      void navigate(`/practice/sets/${set.id}`)
    } catch (error) {
      setStartError(errorMessage(error))
      setStartingId(null)
    }
  }

  return { startingId, startError, start }
}
