# AI UI/UX Auditor (UIReviewer)

Enter a URL, get a full-page screenshot, scores, issues and suggestions.
React client + Express server. The Python files in the parent `Lipsa/` folder are unrelated starter code.

## Commands
- Server: `cd server && npm run dev` (port 5000, reloads on code changes; restart after `.env` changes), `npm test`
- Client: `cd client && npm run dev` (port 5173, forwards `/api` and `/screenshots` to port 5000, open to the local network),
  `npm run lint`, `npm run build`
- Settings are described in `server/.env.example`. The client uses `VITE_API_BASE_URL` only when deployed.
  Never print or commit keys.
- Git root is the parent `Lipsa/` folder, which is why `render.yaml` is there.

## Request flow
1. `client/src/App.jsx` holds the app state. `client/src/config/api.js` makes the requests and words their errors.
2. `server/index.js`: rate limit, `normalizeUrl`, `assertPublicUrl`, concurrency limit, then the audit.
3. `services/pageVisitor.js` opens the page in a new Chromium, takes a JPEG screenshot (cut at 12000px) and runs
   `services/domExtractor.js`. It closes the browser before Gemini is called.
4. `services/geminiService.js` tries `GEMINI_MODEL`, then a backup model, then the first again. If all fail it returns
   `services/fallbackReview.js`. `review.source` is `ai` or `rules`, and the UI shows which.
   `gemini-3.8-flash` was too overloaded on the free tier to use (Dec 2026).
5. `services/screenshotStore.js` saves the image and keeps the newest 50.

## Security rules
- All browser traffic goes through the proxy in `utils/networkGuard.js`, which refuses private addresses, including after
  redirects. Don't launch Chromium without it.
- Throw `AuditError(message, status)` for anything the visitor should read. Other errors are logged and answered generically.
- `playwright` in `server/package.json` and the image tag in `server/Dockerfile` must be the same version.

## Contracts to keep in sync
- `review`: `score`, `scores{overall,ui,ux,accessibility,seo,performance}` (0-10), text fields `summary, ui, ux,
  accessibility, seo, performance`, `strengths[]` and `suggestions[]` (strings),
  `issues[]{id,severity,category,title,description,target}`. Severity is `high | medium | low`.
  A change must be made in `REVIEW_SCHEMA`, `fallbackReview.js` and the client components.
- `domData` field names come from `domExtractor.js` (e.g. `headings.total`, `headings.h1List`, `images.missingAlt`).
- Whole results are stored in localStorage (`audit-history`, max 12), so old saved audits must still render
  after a shape change. Logic is in `client/src/utils/auditHistory.js`.

## UI conventions
- Direction: minimal and editorial. White paper, near-black ink, one green accent. No glass, glows, gradients,
  badges or decorative icons. Red and amber are only for severity and scores.
- Tailwind v4, no config file. Colours are role tokens in `client/src/index.css` (`bg-paper`, `bg-surface`, `text-ink`,
  `text-muted`, `border-line`, `bg-accent`, `text-high|medium|low`). They switch with the theme, so don't use `dark:`
  variants or raw Tailwind colours. Exception: the sample page in `ExampleScan.jsx` has its own fixed colours.
- Light is the default theme; dark is the `.dark` class on `<html>`, saved as `ui-theme` in localStorage.
- Font: Poppins (Google Fonts, linked in `client/index.html`). Icons: `@phosphor-icons/react` (use the names ending in `Icon`).
- Labels, severity colours, score colours and verdicts are shared by screen and PDF in `client/src/utils/review.js`.
- PDF export is the browser print dialog. `PrintReport.jsx` is the print-only layout (page setup is in `index.css`);
  the app is `print:hidden`. New report content usually needs adding there too.

## Known limits
- Render's free plan (0.1 CPU, 512 MB) is tight for Chromium, so big sites may be slow or fail there.
- Rate limiting relies on `TRUST_PROXY_HOPS` matching the host. Check it after the first deploy.
- Screenshots live on the server's disk, so old audits lose theirs when the host restarts.
- The loading steps are timed estimates; the server doesn't report progress.
- Page weight is measured, load time isn't.
