/** 외부 도구 주소. 환경별로 .env.local 또는 빌드 환경 변수에서 설정. */
export const EXTERNAL_LINKS = {
  grafana: import.meta.env.VITE_GRAFANA_URL,
  cloudwatch: import.meta.env.VITE_CLOUDWATCH_URL,
  argocd: import.meta.env.VITE_ARGOCD_URL,
  n8n: import.meta.env.VITE_N8N_URL,
  trace: import.meta.env.VITE_TRACE_URL,
} as const satisfies Record<string, string | undefined>
