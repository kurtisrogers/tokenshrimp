import { useMemo } from 'react'
import { buildBookmarkletHref, getAppBaseUrl } from './bookmarklet/scanner'
import { ScanInstructions } from './components/ScanInstructions'
import { ScanResults } from './components/ScanResults'
import { UrlInput } from './components/UrlInput'
import { useScanSession } from './hooks/useScanSession'
import './App.css'

function App() {
  const { result, isWaiting, startScan, loadDemo, reset } = useScanSession()
  const bookmarkletHref = useMemo(() => buildBookmarkletHref(getAppBaseUrl()), [])

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo-mark" aria-hidden="true">
          🍪
        </div>
        <div>
          <h1>Cookie Compliance Checker</h1>
          <p className="tagline">
            Detect GDPR violations — cookies set before user consent
          </p>
        </div>
      </header>

      <main className="app-main">
        {!result ? (
          <>
            <UrlInput
              onSubmit={startScan}
              onDemo={loadDemo}
              disabled={isWaiting}
            />
            <ScanInstructions
              bookmarkletHref={bookmarkletHref}
              isWaiting={isWaiting}
            />
          </>
        ) : (
          <ScanResults result={result} onReset={reset} />
        )}
      </main>

      <footer className="app-footer">
        <p>
          This tool checks for common GDPR issues. It is not legal advice — consult a
          privacy professional for compliance audits.
        </p>
      </footer>
    </div>
  )
}

export default App
