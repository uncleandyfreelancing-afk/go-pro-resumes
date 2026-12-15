# Go Pro Resumes

A full-stack US resume sample generator with a marketing landing page, secure email/password accounts, 17 profession profiles, six live templates, fictional career-content controls, encrypted personal-detail storage, and server-rendered US Letter PDFs.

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

## Pages and authentication

- `/` — marketing landing page with an interactive template preview
- `/login` — account creation, login, password visibility, validation, and guest access
- `/app` — the complete resume generator and studio, with an optional Skills tab for core skills, technical skills, and tools

Accounts use scrypt password hashing, encrypted user records, signed HttpOnly session cookies, and rate-limited authentication endpoints. Sessions last seven days. The API exposes `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout`, and `/api/auth/me`. Guest access remains available for the complete resume workflow.

## Deploy to Vercel

The repository includes `vercel.json` and a single serverless Express API at `api/index.js`, with an explicit rewrite for nested API routes. Vercel builds the Vite frontend and runs generation, regeneration, template updates, deletion, and PDF export as serverless API routes.

For the deployed app, create a **private Vercel Blob store**, connect it to the project, and set `DATA_ENCRYPTION_KEY` to a base64-encoded 32-byte secret. When `BLOB_READ_WRITE_TOKEN` is present, the API stores encrypted resume records in private Blob storage. Local development continues to use the encrypted `.data/` file store.

```bash
npx vercel login
npx vercel link --yes
npx vercel storage create go-pro-resumes --type blob --access private
npx vercel storage connect go-pro-resumes --yes
node -e "process.stdout.write(require('crypto').randomBytes(32).toString('base64'))" | npx vercel env add DATA_ENCRYPTION_KEY production
npx vercel deploy --prod --yes
```

Set `ANTHROPIC_API_KEY` as a Vercel environment variable only if AI-written generation is desired. The built-in engine works without it.

## AI configuration

Copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY` to enable AI-written profile content. `ANTHROPIC_MODEL` can override the configured model.

Without a key—or if the AI request fails validation, times out, or is unavailable—the app uses its built-in profession-aware generation engine. The workspace identifies which engine created the sample. The app remains fully functional in either mode.

Only an approximate age and timeline constraints are sent to the AI provider. Names, phone numbers, email addresses, LinkedIn URLs, and exact birth dates are not included in AI requests. API keys remain server-side.

## Privacy and fictional-content safeguards

- Personal details and user credentials are encrypted at rest with AES-256-GCM.
- Passwords are hashed with scrypt and are never stored in plaintext.
- Authentication sessions use signed HttpOnly, SameSite=Lax cookies; Secure is enabled on Vercel.
- Set `DATA_ENCRYPTION_KEY` to a base64-encoded 32-byte key in production. A local owner-only development key is generated when it is omitted.
- Records expire after 24 hours and can be deleted immediately from the workspace.
- Date of birth shapes the fictional timeline but never appears in the preview or PDF.
- Every preview and PDF page labels career details as fictional and unverified.
- Regeneration preserves the entered contact details and user-added skills while avoiding previously used professions.
- User-added skills appear in a separate **User-Provided Skills** section in the live preview and PDF, distinct from generated qualifications.
- Contact details are never presented as verification of generated employment, education, skills, or credentials.

For production deployment, use HTTPS, a managed secret for the encryption key, persistent encrypted storage, and appropriate access controls for your hosting environment.

## Application structure

- `src/` — React landing page, authentication screens, responsive studio, live preview, and routing
- `src/auth.jsx` — client session state and logout handling
- `server/auth.js` — scrypt password hashing and signed session cookies
- `server/app.js` — validated API, rate limits, security headers, authentication, and workflow routes
- `server/ai.js` — server-only AI integration with validated JSON output and fallback
- `server/generator.js` — randomization, timeline generation, schemas, and input validation
- `server/data/` — 17 profession knowledge bases and accurate US city/state combinations
- `server/store.js` — encrypted, expiring local personal-detail store
- `server/blob-store.js` — encrypted private Vercel Blob persistence for serverless deployments
- `api/index.js` — Vercel serverless API entry point
- `server/pdf.js` — selectable-text PDFKit renderer with automatic page breaks and continuation labels

## Verification

```bash
npm test
npm run build
```

The automated suite covers account creation, login, logout, session persistence, credential encryption, input validation, user-skill validation and PDF labeling, all professions, regeneration, template changes, deletion, PDF dimensions, text bounds, fictional labels, multi-page output, and Vercel routing.

With the dev server running, browser workflow tests are also available:

```bash
npx playwright install chromium
npm run test:e2e
```

The browser test covers the landing page, account creation, session reloads, logout, desktop and mobile generation, all six template switches, regeneration, personal-detail preservation, responsive overflow, and PDF download. `npm run test:pdf:visual` renders the downloaded PDF pages into `test-results/` for inspection.
