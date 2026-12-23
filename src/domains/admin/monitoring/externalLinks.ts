/**
 * 외부 도구 주소. 비밀값 없음. 환경 변수로 바꿀 수 있음.
 * Grafana와 Argo CD는 외부에 공개하지 않아 kubectl port-forward를 켜 둔 PC에서만 열림.
 */
export const EXTERNAL_LINKS = {
  grafana: import.meta.env.VITE_GRAFANA_URL || 'http://localhost:3000/d/awsome-service',
  argocd: import.meta.env.VITE_ARGOCD_URL || 'https://localhost:8080',
  cloudwatch:
    import.meta.env.VITE_CLOUDWATCH_URL ||
    'https://ap-northeast-2.console.aws.amazon.com/cloudwatch/home?region=ap-northeast-2#alarmsV2:',
} as const satisfies Record<string, string>
