import { describe, expect, it } from 'vitest'
import type { RawScanPayload } from '../types'
import { decodeScanPayload, encodeScanPayload, parseScanFromSearch } from './scanPayload'

const samplePayload: RawScanPayload = {
  type: 'COOKIE_SCAN_RESULT',
  url: 'https://example.com',
  scannedAt: '2026-01-01T00:00:00.000Z',
  bannerVisible: true,
  consentGiven: false,
  cookies: [{ name: '_ga', value: 'GA1.2.123' }],
}

describe('scanPayload', () => {
  it('round-trips encoded scan payloads', () => {
    const encoded = encodeScanPayload(samplePayload)
    expect(decodeScanPayload(encoded)).toEqual(samplePayload)
  })

  it('parses scan data from query strings', () => {
    const encoded = encodeScanPayload(samplePayload)
    const parsed = parseScanFromSearch(`?scan=${encodeURIComponent(encoded)}`)
    expect(parsed).toEqual(samplePayload)
  })

  it('rejects invalid payloads', () => {
    expect(decodeScanPayload('not-valid')).toBeNull()
  })
})
