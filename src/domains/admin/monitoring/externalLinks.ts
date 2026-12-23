/**
 * 외부 도구 주소. 비밀값 없음. 환경 변수로 바꿀 수 있음.
 * Argo CD는 외부에 공개하지 않아 kubectl port-forward를 켜 둔 PC에서만 열림.
 */
export const EXTERNAL_LINKS = {
  argocd: import.meta.env.VITE_ARGOCD_URL || 'https://localhost:8080',
} as const satisfies Record<string, string>
