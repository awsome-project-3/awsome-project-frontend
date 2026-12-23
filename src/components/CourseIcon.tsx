/** '강의' 메뉴와 화면 제목에 쓰는 아이콘. 자체 제작. 장식이므로 옆에 글자를 함께 표시 */
export function CourseIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" strokeLinejoin="round" aria-hidden="true">
      {/* 뒤표지 */}
      <path d="m2.5 22.8 12.7 6.7 14.3-6v1.6L15.2 31.2 2.5 24.5z" fill="var(--color-tangerine)" />
      {/* 책장 */}
      <path d="m15.2 24.3 13.3-5.6v4.7l-13.3 5.6z" fill="var(--color-white)" />
      <path d="m15.2 26 13.3-5.6M15.2 27.6l13.3-5.6" stroke="var(--color-peach)" strokeWidth=".7" />
      {/* 책등 */}
      <path d="m2.5 17.3 12.7 6.7v5.5L2.5 22.8z" fill="var(--color-apricot)" />
      {/* 앞표지 */}
      <path d="m2.5 17.3 14.3-6 12.7 6.2v1.2L15.2 24.7 2.5 18z" fill="var(--color-peach)" />
      <path d="m2.5 17.3 12.7 6.7 14.3-6.5" stroke="var(--color-cream)" strokeWidth=".6" />
      {/* 구름과 그림자. 구름은 --color-info를 밝게 한 하늘색 */}
      <ellipse cx="16.2" cy="18" rx="7.5" ry="2.6" fill="var(--color-apricot)" />
      <path
        d="M10.3 15.6a4.7 4.7 0 0 1-.7-9.3 6.9 6.9 0 0 1 13-1.3 5.4 5.4 0 0 1-.3 10.6z"
        fill="oklch(from var(--color-info) 83% 0.09 h)"
      />
      <path d="M11.8 7.6a4.7 4.7 0 0 1 3.7-3.7" stroke="var(--color-white)" strokeWidth="1.3" strokeLinecap="round" opacity=".7" />
    </svg>
  )
}
