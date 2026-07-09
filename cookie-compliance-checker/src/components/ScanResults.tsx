import type { ScanResult } from '../types'
import { CookieTable } from './CookieTable'

interface ScanResultsProps {
  result: ScanResult
  onReset: () => void
}

export function ScanResults({ result, onReset }: ScanResultsProps) {
  const breachCookieNames = new Set(
    result.breaches.flatMap((breach) => breach.cookies),
  )

  return (
    <section className="results-panel">
      <header className="results-header">
        <div>
          <h2>Scan Results</h2>
          <p className="results-url">{result.url}</p>
          <p className="results-meta">
            Scanned {new Date(result.scannedAt).toLocaleString()}
          </p>
        </div>
        <div className={`compliance-badge ${result.isCompliant ? 'compliant' : 'non-compliant'}`}>
          {result.isCompliant ? 'Compliant' : 'GDPR Breach Detected'}
        </div>
      </header>

      <div className="status-grid">
        <StatusCard
          label="Consent Banner"
          value={result.bannerVisible ? 'Visible' : 'Not detected'}
          variant="neutral"
        />
        <StatusCard
          label="Consent Given"
          value={result.consentGiven ? 'Yes' : 'No'}
          variant={result.consentGiven ? 'ok' : 'warning'}
        />
        <StatusCard
          label="Cookies Found"
          value={String(result.cookies.length)}
          variant="neutral"
        />
        <StatusCard
          label="Violations"
          value={String(result.breaches.length)}
          variant={result.breaches.length > 0 ? 'error' : 'ok'}
        />
      </div>

      {result.breaches.length > 0 && (
        <div className="breaches-section">
          <h3>GDPR Violations</h3>
          <ul className="breach-list">
            {result.breaches.map((breach, index) => (
              <li key={`${breach.type}-${index}`} className={`breach-item severity-${breach.severity}`}>
                <div className="breach-header">
                  <span className="breach-severity">{breach.severity.toUpperCase()}</span>
                  <span className="breach-cookies">
                    {breach.cookies.join(', ')}
                  </span>
                </div>
                <p>{breach.message}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.isCompliant && (
        <div className="compliant-message">
          <p>
            No GDPR violations detected. Only essential or functional cookies were found
            before consent, or consent was already recorded.
          </p>
        </div>
      )}

      <div className="results-actions">
        <button type="button" className="btn btn-secondary" onClick={onReset}>
          Scan another site
        </button>
      </div>

      <h3>Cookie Details</h3>
      <CookieTable cookies={result.cookies} breachCookieNames={breachCookieNames} />
    </section>
  )
}

interface StatusCardProps {
  label: string
  value: string
  variant: 'ok' | 'warning' | 'error' | 'neutral'
}

function StatusCard({ label, value, variant }: StatusCardProps) {
  return (
    <div className={`status-card variant-${variant}`}>
      <span className="status-label">{label}</span>
      <span className="status-value">{value}</span>
    </div>
  )
}
