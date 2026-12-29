# UIReviewer

Paste a link and get scores for design, ease of use, accessibility, SEO and performance, with a list of what to fix.

A headless browser opens the page, takes a full-page screenshot and measures its structure. Google Gemini reviews both. If Gemini can't be reached, a simpler rule-based review is shown and labelled as such.

## Features

- Scores from 0 to 10, issues by severity (high, medium, low), suggestions and strengths
- Full-page screenshot with zoom
- What's on the page: headings, links, images, buttons, form fields, meta tags and page weight
- PDF report
- Audit history in the browser, with side-by-side comparison
- Ready-made prompt for AI coding assistants
- Light and dark themes

## Tech

- **Client**: React 19, Vite, Tailwind CSS 4, Phosphor Icons
- **Server**: Node.js 22+, Express 5, Playwright (Chromium), Google Gen AI SDK

## Run it locally

You need Node.js 22 or newer and a free [Gemini API key](https://aistudio.google.com/apikey).

```bash
cd server
npm install              # also downloads Chromium
cp .env.example .env     # then add your GEMINI_API_KEY
npm run dev              # http://localhost:5000
```

In a second terminal:

```bash
cd client
npm install
npm run dev              # http://localhost:5173, also prints an address for your phone
```

Checks: `npm test` in `server`, `npm run lint` and `npm run build` in `client`.

## Settings

All server settings are described in `server/.env.example`. The client has one, `VITE_API_BASE_URL`, needed only when deployed.

To audit a site running on your own computer, set `ALLOW_PRIVATE_URLS=true` in `server/.env`. Never do this on a public server.

## Deploy

The server needs a host that can run Docker, because it runs a browser. The client is a static site.

1. **Server on [Render](https://render.com)**: New > Blueprint, and pick this repository. `render.yaml` at the repository root sets it up. Enter `GEMINI_API_KEY` when asked, and any placeholder for `CLIENT_ORIGIN` for now.
2. **Client on [Vercel](https://vercel.com)**: import the repository, set **Root Directory** to `ai-powered-ui-ux-auditor/client`, and add `VITE_API_BASE_URL` with your Render address.
3. Back on Render, set `CLIENT_ORIGIN` to your Vercel address, with no slash at the end.

On Render's free plan the server sleeps after 15 minutes without visitors and takes about a minute to wake. Screenshots are lost when it restarts.

## API

`GET /api/health` returns `{ "status": "ok" }`.

`POST /api/analyze` with `{ "url": "example.com" }` returns `{ success, url, screenshotUrl, timestamp, domData, review }`. Errors return `{ success: false, error }`. Each visitor can run 10 audits per 10 minutes.

## License

MIT
