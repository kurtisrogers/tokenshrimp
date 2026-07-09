import type { RawScanPayload } from '../types'

const MESSAGE_TYPE = 'COOKIE_SCAN_RESULT'

export function encodeScanPayload(payload: RawScanPayload): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
}

export function decodeScanPayload(encoded: string): RawScanPayload | null {
  try {
    const json = decodeURIComponent(escape(atob(encoded)))
    const payload = JSON.parse(json) as RawScanPayload
    if (payload.type !== MESSAGE_TYPE || !Array.isArray(payload.cookies)) {
      return null
    }
    return payload
  } catch {
    return null
  }
}

export function parseScanFromSearch(search: string): RawScanPayload | null {
  const params = new URLSearchParams(search)
  const encoded = params.get('scan')
  if (!encoded) return null
  return decodeScanPayload(encoded)
}
