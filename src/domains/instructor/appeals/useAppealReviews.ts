import { useState } from 'react'
import { useApiQuery } from '../../../api/useApiQuery'
import type { AppealReview } from '../../appeal/types'
import { fetchAppealReviews } from './api'

const decidedTime = (review: AppealReview) => Date.parse(review.decision?.decided_at ?? '')

/** 담당 강의의 이의신청. 대기는 오래된 순, 처리한 신청은 최근 결정 순 */
export function useAppealReviews() {
  const [version, setVersion] = useState(0)
  const { data, error } = useApiQuery(`appeal-reviews:${version}`, fetchAppealReviews)
  const items = data?.items
  return {
    waiting: items?.filter((item) => !item.decision),
    decided: items?.filter((item) => item.decision).sort((a, b) => decidedTime(b) - decidedTime(a)),
    error,
    reload: () => setVersion((prev) => prev + 1),
  }
}
