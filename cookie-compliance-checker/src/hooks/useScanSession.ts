import { useCallback, useEffect, useState } from 'react'
import type { RawScanPayload, ScanResult } from '../types'
import { analyzeCompliance } from '../gdpr/complianceChecker'

const MESSAGE_TYPE = 'COOKIE_SCAN_RESULT'

function parseScanFromUrl(): RawScanPayload | null {
  const params = new URLSearchParams(window.location.search)
  const encoded = params.get('scan')
  if (!encoded) return null

  try {
    const payload = JSON.parse(atob(encoded)) as RawScanPayload
    if (payload.type !== MESSAGE_TYPE) return null
    return payload
  } catch {
    return null
  }
}

export function useScanSession() {
  const [result, setResult] = useState<ScanResult | null>(null)
  const [scanWindow, setScanWindow] = useState<Window | null>(null)
  const [isWaiting, setIsWaiting] = useState(false)

  const handlePayload = useCallback((payload: RawScanPayload) => {
    if (payload.type !== MESSAGE_TYPE) return
    setResult(analyzeCompliance(payload))
    setIsWaiting(false)
  }, [])

  useEffect(() => {
    const fromUrl = parseScanFromUrl()
    if (fromUrl) {
      handlePayload(fromUrl)
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [handlePayload])

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data as RawScanPayload | undefined
      if (data?.type !== MESSAGE_TYPE || !Array.isArray(data.cookies)) return
      handlePayload(data)
    }

    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [handlePayload])

  const startScan = useCallback((url: string) => {
    let normalized = url.trim()
    if (!normalized) return

    if (!/^https?:\/\//i.test(normalized)) {
      normalized = `https://${normalized}`
    }

    setResult(null)
    setIsWaiting(true)

    const popup = window.open(normalized, 'cookie-scan')
    setScanWindow(popup)

    if (!popup) {
      setIsWaiting(false)
      alert('Popup blocked. Please allow popups for this site and try again.')
    }
  }, [])

  const loadDemo = useCallback(() => {
    const demoPayload: RawScanPayload = {
      type: MESSAGE_TYPE,
      url: 'https://example-shop.com',
      scannedAt: new Date().toISOString(),
      bannerVisible: true,
      consentGiven: false,
      cookies: [
        { name: 'session_id', value: 'abc123' },
        { name: '_ga', value: 'GA1.2.123456789.1234567890' },
        { name: '_gid', value: 'GA1.2.9876543210.1234567890' },
        { name: '_fbp', value: 'fb.1.1234567890123.1234567890' },
        { name: 'OptanonConsent', value: 'isGpcEnabled=0' },
      ],
    }
    handlePayload(demoPayload)
    setIsWaiting(false)
  }, [handlePayload])

  const reset = useCallback(() => {
    setResult(null)
    setIsWaiting(false)
    if (scanWindow && !scanWindow.closed) {
      scanWindow.close()
    }
    setScanWindow(null)
  }, [scanWindow])

  return {
    result,
    isWaiting,
    startScan,
    loadDemo,
    reset,
  }
}
