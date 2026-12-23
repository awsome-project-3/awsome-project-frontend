import { useState, type ReactNode } from 'react'
import { Button } from '../../../../components/Button'
import { grafanaUrl, startGrafanaSession, type GrafanaDashboard } from '../api'
import styles from '../monitoring.module.css'

interface GrafanaButtonProps {
  dashboard: GrafanaDashboard
  variant?: 'text' | 'button'
  children: ReactNode
}

/** 관리자 확인을 거쳐 Grafana 대시보드를 새 탭으로 엶. 별도 로그인 없음 */
export function GrafanaButton({ dashboard, variant = 'text', children }: GrafanaButtonProps) {
  const [state, setState] = useState<'idle' | 'opening' | 'failed'>('idle')

  async function open() {
    // 응답을 받은 뒤 열면 팝업으로 차단되므로 먼저 빈 탭을 엶
    const tab = window.open('', '_blank')
    if (!tab) return setState('failed')
    tab.opener = null
    setState('opening')
    try {
      await startGrafanaSession()
      tab.location.replace(new URL(grafanaUrl(dashboard), window.location.origin))
      setState('idle')
    } catch {
      tab.close()
      setState('failed')
    }
  }

  const props = {
    disabled: state === 'opening',
    title: state === 'failed' ? '열지 못했어요. 다시 눌러 주세요' : undefined,
    onClick: () => void open(),
  }
  const content = (
    <>
      {children} <span aria-hidden="true">↗</span>
      {state === 'failed' && <span role="alert"> 다시 시도</span>}
    </>
  )
  if (variant === 'button') return <Button {...props}>{content}</Button>
  return (
    <button type="button" className={styles.textButton} {...props}>
      {content}
    </button>
  )
}
