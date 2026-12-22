import type { ReactNode } from 'react'

export type FeatureKey = 'course' | 'tutor' | 'question' | 'exam' | 'progress' | 'appeal'

// 서비스 소개용 자체 제작 그림. 색은 컬러칩 변수 사용
// data-part="move": 카드에 마우스를 올리면 움직이는 부분
const ILLUSTRATIONS: Record<FeatureKey, ReactNode> = {
  course: (
    <>
      <path d="M14 28h42v58H22a8 8 0 0 1-8-8z" fill="var(--color-navy)" />
      <path d="M64 28h42v50a8 8 0 0 1-8 8H64z" fill="var(--color-navy)" />
      <path d="M20 22c14-3 28-1 40 7v50c-12-8-26-10-40-7z" fill="var(--color-white)" />
      <path d="M100 22c-14-3-28-1-40 7v50c12-8 26-10 40-7z" fill="var(--color-peach)" />
      <path d="M28 36c8-1 16 0 24 4M28 47c8-1 16 0 24 4M28 58c5-1 10 0 15 2" stroke="var(--color-placeholder)" strokeWidth="3" strokeLinecap="round" />
      <g data-part="move">
        <path d="M82 18v25l-7-5-7 7V22c4-2 9-4 14-4z" fill="var(--color-orange)" />
      </g>
    </>
  ),
  tutor: (
    <>
      <rect x="12" y="16" width="72" height="50" rx="14" fill="var(--color-info)" />
      <path d="M26 60v20l20-16z" fill="var(--color-info)" />
      <circle cx="33" cy="41" r="5" fill="var(--color-white)" />
      <circle cx="48" cy="41" r="5" fill="var(--color-white)" />
      <circle cx="63" cy="41" r="5" fill="var(--color-white)" />
      <g data-part="move">
        <rect x="58" y="50" width="50" height="34" rx="11" fill="var(--color-apricot)" />
        <path d="M96 80v14L80 82z" fill="var(--color-apricot)" />
        <path d="M69 63h28M69 72h18" stroke="var(--color-navy)" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </>
  ),
  question: (
    <>
      <g data-part="move">
        <rect x="26" y="12" width="70" height="70" rx="10" fill="var(--color-orange)" transform="rotate(7 61 47)" />
      </g>
      <rect x="20" y="16" width="70" height="72" rx="10" fill="var(--color-white)" stroke="var(--color-border)" strokeWidth="2" />
      <path d="M44 34a11 11 0 1 1 15 10c-3 1.5-4 3-4 6" stroke="var(--color-navy)" strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="55" cy="58.5" r="3.5" fill="var(--color-navy)" />
      <rect x="31" y="70" width="22" height="8" rx="4" fill="var(--color-info)" />
      <rect x="58" y="70" width="22" height="8" rx="4" fill="var(--color-border)" />
    </>
  ),
  exam: (
    <>
      <rect x="22" y="18" width="62" height="70" rx="9" fill="var(--color-navy)" />
      <rect x="29" y="27" width="48" height="54" rx="4" fill="var(--color-white)" />
      <rect x="40" y="11" width="26" height="15" rx="5" fill="var(--color-orange)" />
      <path d="m36 41 4 4 7-8M36 58l4 4 7-8" stroke="var(--color-success)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M54 42h16M54 59h9" stroke="var(--color-placeholder)" strokeWidth="4" strokeLinecap="round" />
      <g data-part="move">
        <circle cx="86" cy="72" r="20" fill="var(--color-apricot)" />
        <circle cx="86" cy="72" r="13" fill="var(--color-white)" />
        <path d="M86 64v8l6 4" stroke="var(--color-navy)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  ),
  progress: (
    <>
      <rect x="16" y="60" width="19" height="28" rx="5" fill="var(--color-peach)" />
      <rect x="41" y="46" width="19" height="42" rx="5" fill="var(--color-apricot)" />
      <rect x="66" y="30" width="19" height="58" rx="5" fill="var(--color-orange)" />
      <path d="M20 44 48 30l20-14" stroke="var(--color-navy)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="20" cy="44" r="6" fill="var(--color-info)" />
      <circle cx="48" cy="30" r="6" fill="var(--color-info)" />
      <path d="M98 88V22" stroke="var(--color-navy)" strokeWidth="4" strokeLinecap="round" />
      <g data-part="move">
        <path d="M98 20h17l-6 8 6 8H98z" fill="var(--color-success)" />
      </g>
    </>
  ),
  appeal: (
    <>
      <path d="M22 14h46l18 18v50a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8z" fill="var(--color-white)" stroke="var(--color-border)" strokeWidth="2" />
      <path d="M68 14v12a6 6 0 0 0 6 6h12z" fill="var(--color-placeholder)" />
      <path d="M27 38h26M27 50h36M27 62h20" stroke="var(--color-placeholder)" strokeWidth="4" strokeLinecap="round" />
      <g data-part="move">
        <path d="M84 46c8 6 15 7 22 7 0 20-6 32-22 40-16-8-22-20-22-40 7 0 14-1 22-7z" fill="var(--color-info)" />
        <path d="m75 69 7 7 12-14" stroke="var(--color-white)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  ),
}

export function FeatureIllustration({ feature }: { feature: FeatureKey }) {
  return (
    <svg viewBox="0 0 120 100" fill="none" aria-hidden="true">
      <ellipse cx="60" cy="93" rx="46" ry="4" fill="var(--color-border)" />
      {ILLUSTRATIONS[feature]}
    </svg>
  )
}
