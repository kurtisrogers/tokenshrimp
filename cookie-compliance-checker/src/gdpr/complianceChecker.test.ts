import { describe, expect, it } from 'vitest'
import { classifyCookie } from './cookieClassifier'
import { analyzeCompliance } from './complianceChecker'
import type { RawScanPayload } from '../types'

describe('classifyCookie', () => {
  it('classifies Google Analytics as analytics third-party', () => {
    const result = classifyCookie('_ga', 'GA1.2.123')
    expect(result.category).toBe('analytics')
    expect(result.isThirdParty).toBe(true)
  })

  it('classifies session cookies as essential', () => {
    const result = classifyCookie('PHPSESSID', 'abc')
    expect(result.category).toBe('essential')
  })

  it('classifies consent cookies as functional', () => {
    const result = classifyCookie('OptanonConsent', 'isGpcEnabled=0')
    expect(result.category).toBe('functional')
  })
})

describe('analyzeCompliance', () => {
  const basePayload: RawScanPayload = {
    type: 'COOKIE_SCAN_RESULT',
    url: 'https://example.com',
    scannedAt: '2026-01-01T00:00:00.000Z',
    bannerVisible: true,
    consentGiven: false,
    cookies: [],
  }

  it('flags tracking cookies before consent as breach', () => {
    const result = analyzeCompliance({
      ...basePayload,
      cookies: [
        { name: 'session_id', value: 'abc' },
        { name: '_ga', value: 'GA1.2.123' },
        { name: '_fbp', value: 'fb.1.123' },
      ],
    })

    expect(result.isCompliant).toBe(false)
    expect(result.breaches.length).toBeGreaterThan(0)
    expect(result.breaches.some((b) => b.cookies.includes('_ga'))).toBe(true)
  })

  it('passes when only essential cookies exist before consent', () => {
    const result = analyzeCompliance({
      ...basePayload,
      cookies: [
        { name: 'PHPSESSID', value: 'abc' },
        { name: 'OptanonConsent', value: 'pending' },
      ],
    })

    expect(result.isCompliant).toBe(true)
    expect(result.breaches).toHaveLength(0)
  })

  it('passes when consent was given even with tracking cookies', () => {
    const result = analyzeCompliance({
      ...basePayload,
      consentGiven: true,
      cookies: [{ name: '_ga', value: 'GA1.2.123' }],
    })

    expect(result.isCompliant).toBe(true)
  })
})
