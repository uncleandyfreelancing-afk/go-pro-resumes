# Northstar Resume Lab

A full-stack US resume sample generator with 17 profession profiles, six live templates, fictional career-content controls, encrypted personal-detail storage, and server-rendered US Letter PDFs.

## Run locally

```bash
npm install
npm run dev
```

- Web app: `http://localhost:5173`
- API: `http://localhost:3001`

For a production build:

```bash
npm run build
npm start
```

The Express server serves the built frontend when `dist/` exists.

## AI configuration

Copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY` to enable AI-written profile content. `ANTHROPIC_MODEL` can override the configured model.

Without a key—or if the AI request fails validation, times out, or is unavailable—the app uses its built-in profession-aware generation engine. The workspace identifies which engine created the sample. The app remains fully functional in either mode.

Only an approximate age and timeline constraints are sent to the AI provider. Names, phone numbers, email addresses, LinkedIn URLs, and exact birth dates are not included in AI requests. API keys remain server-side.

## Privacy and fictional-content safeguards

- Personal details are encrypted at rest with AES-256-GCM.
- Set `DATA_ENCRYPTION_KEY` to a base64-encoded 32-byte key in production. A local owner-only development key is generated when it is omitted.
- Records expire after 24 hours and can be deleted immediately from the workspace.
- Date of birth shapes the fictional timeline but never appears in the preview or PDF.
- Every preview and PDF page labels career details as fictional and unverified.
- Regeneration preserves the entered contact details and avoids previously used professions.
- Contact details are never presented as verification of generated employment, education, skills, or credentials.

For production deployment, use HTTPS, a managed secret for the encryption key, persistent encrypted storage, and appropriate access controls for your hosting environment.

## Application structure

- `src/` — React homepage, responsive studio, live document preview, and six template styles
- `server/app.js` — validated API, rate limits, security headers, and workflow routes
- `server/ai.js` — server-only AI integration with validated JSON output and fallback
- `server/generator.js` — randomization, timeline generation, schemas, and input validation
- `server/data/` — 17 profession knowledge bases and accurate US city/state combinations
- `server/store.js` — encrypted, expiring personal-detail store
- `server/pdf.js` — selectable-text PDFKit renderer with automatic page breaks and continuation labels

## Verification

```bash
npm test
npm run build
```

The automated suite covers validation, all professions, encryption, regeneration, template changes, deletion, PDF dimensions, text bounds, fictional labels, and multi-page output.

With the dev server running, browser workflow tests are also available:

```bash
npx playwright install chromium
npm run test:e2e
```

The browser test covers desktop and mobile generation, all six template switches, regeneration, personal-detail preservation, responsive overflow, and PDF download. `npm run test:pdf:visual` renders the downloaded PDF pages into `test-results/` for inspection.
