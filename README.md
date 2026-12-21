# FIA - Financial intelligence agency

Local tax planning prototype with a Next.js frontend and backend.

## Run

Use Node.js 20 or newer. In this folder run

```powershell
npm install
npm run dev
```

Open http://127.0.0.1:3000

## Backend

The same development server serves the UI and these API routes.

- `POST /api/calculate` with `{ form }`
- `POST /api/optimise` with `{ form, adjustments }`
- `POST /api/advisor` with `{ form, question }`
- `GET /api/reports` to list reports
- `POST /api/reports` with `{ title, form, notes }`
- `DELETE /api/reports?id=...` to remove a report

Reports are stored in `data/reports.json` on the local server. Existing browser-only reports are not automatically imported. The initial report library contains illustrative samples.

The calculator also runs locally for immediate previews. Advisor replies retrieve matching topics from a curated local tax knowledge collection and link to official sources. The retrieval is keyword-based and replies use templates; there is no external language model or vector database. Sign-in remains a simulated browser session, and report storage is shared by users of this local instance. This prototype is intended for local use.

## Checks

```powershell
npm run lint
npm run build
```

Tax estimates cover the illustrative FY 2025–26 model and should be verified before filing.
# AI-TAX-PLANNING-SYSTEM
AI-Powered Tax planning and optimization platform for Indian taxpayers
