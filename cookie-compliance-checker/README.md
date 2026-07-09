# Cookie Compliance Checker

A client-side web application that helps detect **GDPR cookie violations** — specifically when tracking or non-essential cookies are set **before** the user has accepted a cookie consent banner.

## How it works

Browsers prevent websites from reading cookies on other domains (same-origin policy). This tool uses a **bookmarklet** that runs directly on the site you are testing, capturing cookies at the exact moment before consent.

### Scan workflow

1. **Install the bookmarklet** — drag the "Cookie Scan" button to your bookmarks bar (one-time).
2. **Enter a URL** and click **Start Scan** — the target site opens in a new tab.
3. **Before clicking "Accept"** on any cookie banner, click the bookmarklet in that tab.
4. **View results** — violations are reported back to this app with full cookie details.

Use **Try demo** to see a sample breach without visiting a real site.

## What it checks

| Check | GDPR relevance |
|-------|----------------|
| Analytics cookies (`_ga`, `_gid`, etc.) before consent | Requires explicit opt-in |
| Marketing cookies (`_fbp`, `_gcl_`, etc.) before consent | Requires explicit opt-in |
| Third-party tracking while banner is visible | Suggests cookies load before choice |
| Unknown cookies before consent | Flagged for manual review |

Cookies classified as **strictly necessary** (sessions, CSRF) or **functional** (consent preferences) are allowed before explicit consent.

## Development

```bash
cd cookie-compliance-checker
npm install
npm run dev      # Start dev server at http://localhost:5173
npm run build    # Production build
npm run test     # Run unit tests
npm run preview  # Preview production build
```

## Deployment

The app deploys automatically to GitHub Pages on pushes to `main`.

**Live site:** https://kurtisrogers.github.io/tokenshrimp/

To build locally with the same base path used on GitHub Pages:

```bash
GITHUB_PAGES=true npm run build
```

## Mobile use

The checker works on mobile, but setup is more involved than on desktop because phones don't have a bookmarks bar you can drag to.

- **Demo mode** works on any device — tap "Try demo" to see a sample report.
- **Real scans on mobile** require copying the bookmarklet and pasting it into a bookmark's URL field (see in-app instructions on a phone).
- Use **Safari** (iOS) or **Chrome** (Android) — in-app browsers (Instagram, Facebook, etc.) usually block bookmarklets.
- **Desktop is recommended** for regular auditing.

## Disclaimer

This tool detects common technical patterns associated with GDPR cookie compliance issues. It is **not legal advice** — consult a privacy professional for formal compliance audits.
