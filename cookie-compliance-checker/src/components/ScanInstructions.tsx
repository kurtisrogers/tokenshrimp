import { useState } from 'react'

interface ScanInstructionsProps {
  bookmarkletHref: string
  isWaiting: boolean
}

export function ScanInstructions({ bookmarkletHref, isWaiting }: ScanInstructionsProps) {
  const [copied, setCopied] = useState(false)

  const copyBookmarklet = async () => {
    try {
      await navigator.clipboard.writeText(bookmarkletHref)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this bookmarklet URL:', bookmarkletHref)
    }
  }

  return (
    <section className="instructions-panel">
      <h3>How to scan</h3>
      <ol className="instruction-steps">
        <li>
          <strong>Install the scanner bookmarklet</strong> — drag the button below to your
          bookmarks bar, or click &quot;Copy bookmarklet&quot; and create a bookmark manually.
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
        <a
          className="btn btn-bookmarklet"
          href={bookmarkletHref}
          onClick={(event) => event.preventDefault()}
          onDragStart={(event) => {
            event.dataTransfer.setData('text/uri-list', bookmarkletHref)
            event.dataTransfer.setData('text/plain', bookmarkletHref)
          }}
          draggable
        >
          Cookie Scan
        </a>
        <p className="bookmarklet-hint">Drag this to your bookmarks bar</p>
        <button type="button" className="btn btn-secondary btn-copy" onClick={copyBookmarklet}>
          {copied ? 'Copied!' : 'Copy bookmarklet'}
        </button>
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
          The bookmarklet loads a small scanner script on the site you are testing, so it can
          inspect cookies at the moment before consent — exactly when GDPR violations occur.
        </p>
      </details>
    </section>
  )
}
