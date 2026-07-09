import { buildBookmarkletCode } from '../bookmarklet/scanner'

interface ScanInstructionsProps {
  bookmarkletHref: string
  isWaiting: boolean
}

export function ScanInstructions({ bookmarkletHref, isWaiting }: ScanInstructionsProps) {
  return (
    <section className="instructions-panel">
      <h3>How to scan</h3>
      <ol className="instruction-steps">
        <li>
          <strong>Install the scanner bookmarklet</strong> — drag the button below to your
          bookmarks bar (one-time setup).
        </li>
        <li>
          <strong>Enter a URL and click &quot;Start Scan&quot;</strong> — the site opens in a
          new tab.
        </li>
        <li>
          <strong>Before accepting cookies</strong>, click the bookmarklet on that tab to
          capture cookies and check for violations.
        </li>
      </ol>

      <div className="bookmarklet-area">
        <a className="btn btn-bookmarklet" href={bookmarkletHref}>
          Cookie Scan
        </a>
        <p className="bookmarklet-hint">Drag this to your bookmarks bar</p>
      </div>

      {isWaiting && (
        <div className="waiting-banner">
          <div className="spinner" aria-hidden="true" />
          <p>
            Waiting for scan results… Open the target site tab and run the bookmarklet
            <strong> before </strong>
            clicking &quot;Accept&quot; on any cookie banner.
          </p>
        </div>
      )}

      <details className="technical-note">
        <summary>Why a bookmarklet?</summary>
        <p>
          Browsers block websites from reading cookies on other domains (same-origin policy).
          The bookmarklet runs directly on the site you are testing, so it can inspect cookies
          at the moment before consent — exactly when GDPR violations occur.
        </p>
      </details>
    </section>
  )
}

export function getBookmarkletHref(): string {
  return buildBookmarkletCode(window.location.origin)
}
