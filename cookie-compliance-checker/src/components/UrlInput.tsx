import { useState, type FormEvent } from 'react'

interface UrlInputProps {
  onSubmit: (url: string) => void
  onDemo: () => void
  disabled?: boolean
}

export function UrlInput({ onSubmit, onDemo, disabled }: UrlInputProps) {
  const [url, setUrl] = useState('')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSubmit(url)
  }

  return (
    <form className="url-form" onSubmit={handleSubmit}>
      <label htmlFor="site-url" className="url-label">
        Website URL
      </label>
      <div className="url-input-row">
        <input
          id="site-url"
          type="text"
          className="url-input"
          placeholder="https://example.com"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          disabled={disabled}
          required
        />
        <button type="submit" className="btn btn-primary" disabled={disabled}>
          Start Scan
        </button>
      </div>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={onDemo}
        disabled={disabled}
      >
        Try demo (sample breach)
      </button>
    </form>
  )
}
