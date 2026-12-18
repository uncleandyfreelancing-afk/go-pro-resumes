# Go Pro Resumes

A platform-aware remote-work resume generator with a marketing landing page, secure email/password accounts, multi-platform targeting, role-specific customization, encrypted personal-detail storage, and server-rendered US Letter PDFs.

## Platform-aware generation

Users can select one or more platforms and receive a separate tailored resume for each. The searchable directory includes **62 curated platforms** across four categories:

- **AI Training & Data:** Appen, Outlier, OneForma, Micro1, DataAnnotation, Scale AI, TELUS Digital AI, Remotasks, Microworkers, Alignerr, Mercor, Handshake AI, Turing, SME Careers (SuperAnnotate), Meridial (Invisible Technologies), Aligned Labs, RWS TrainAI, iMerit, CloudFactory, Sama, Mindrift (formerly Toloka), CrowdGen by Appen, Clickworker, SproutGigs, Prolific, Welocalize, TaskUs, and ModSquad
- **Freelance Marketplaces:** Upwork, Fiverr, Freelancer.com, PeoplePerHour, Toptal, Contra, and Wellfound
- **Remote Job Boards:** Remote.co, We Work Remotely, FlexJobs, Remote OK, Himalayas, Jobspresso, Working Nomads, Remotive, Dynamite Jobs, NoDesk, and Jobicy
- **Virtual Assistance & Operations:** Belay, Boldly, Time Etc, Zirtual, Fancy Hands, Wing, Prialto, 24/7 Virtual Assistant, LiveOps, Working Solutions, Arise, Concentrix, Foundever, and TTEC

Unshake remains labeled as unverified. Closed platforms are intentionally excluded, and Toloka is represented by its current Mindrift branding. This is a curated directory, not a claim that every remote-work platform is included.

Target roles include AI Trainer, AI Data Annotator, AI Response Evaluator, Search Engine Evaluator, Content Moderator, Online Researcher, Transcriptionist, Data Collection Specialist, Image and Video Annotator, Virtual Assistant, and custom remote roles.

Platform and role guidance influences summaries, relevant competencies, and resume terminology. An optional job description takes priority over generic platform guidance. Multiple selected platforms produce separate resume variants with independent previews, template settings, regeneration, and platform-specific PDF filenames.

## Truthful resume content

The generator does not invent employers, schools, degrees, certifications, projects, dates, achievements, or skills. It tailors wording using the applicant's supplied background and skills; missing experience is omitted rather than fabricated. A target platform is an application destination, not an employer.

## PayHero payments

Resume generation is gated behind a PayHero M-Pesa STK push. The temporary test price is **KSh 50 per resume**; selecting multiple platforms charges KSh 50 for each separate platform-specific resume. Restore both `RESUME_PRICE_KES` and `VITE_RESUME_PRICE_KES` to `300` after the test. The M-Pesa prompt number is separate from the resume contact number and is never included on the resume. The backend verifies transaction status, reference, external reference, and exact amount with PayHero before generating. Pending payment data is encrypted in storage and expires with the 24-hour retention period.

Vercel environment variables required:

- `PAYHERO_AUTH_TOKEN` — sensitive PayHero Basic Auth token (server-side only)
- `PAYHERO_CHANNEL_ID` — numeric PayHero M-Pesa payment channel ID
- `RESUME_PRICE_KES` — server-side price per resume (currently `50` for testing)
- `VITE_RESUME_PRICE_KES` — matching client-visible price (currently `50` for testing)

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
- `/app` — platform-aware resume generator and studio

The generator form includes Personal and Application tabs. Accounts use scrypt password hashing, encrypted user records, signed HttpOnly session cookies, and rate-limited authentication endpoints. Sessions last seven days. The API exposes `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout`, and `/api/auth/me`. Guest access remains available for the complete workflow.

## Deploy to Vercel

The repository includes `vercel.json` and a single serverless Express API at `api/index.js`, with an explicit rewrite for nested API routes. Vercel builds the Vite frontend and runs generation, regeneration, template updates, deletion, authentication, and PDF export as serverless API routes.

For durable production storage, create a **private Vercel Blob store**, connect it to the project, and set `DATA_ENCRYPTION_KEY` to a base64-encoded 32-byte secret. When `BLOB_READ_WRITE_TOKEN` is present, the API stores encrypted resume and user records in private Blob storage. Local development continues to use the encrypted `.data/` file store. The app also has a tested stateless fallback for regeneration and PDF export.

```bash
npx vercel login
npx vercel link --yes
npx vercel storage create go-pro-resumes --type blob --access private
npx vercel storage connect go-pro-resumes --yes
node -e "process.stdout.write(require('crypto').randomBytes(32).toString('base64'))" | npx vercel env add DATA_ENCRYPTION_KEY production
npx vercel deploy --prod --yes
```

Set `ANTHROPIC_API_KEY` as a Vercel environment variable only if AI-written tailoring is desired. The built-in platform-aware engine works without it.

## AI configuration

Copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY` to enable AI-written summaries and skill selection. `ANTHROPIC_MODEL` can override the configured model.

Without a key—or if the AI request fails validation, times out, returns unsupported skills, or is unavailable—the app uses its built-in platform-aware generation engine. The workspace identifies which engine created the draft.

When AI is enabled, the provider receives the selected platform, role, optional job description, user-provided background and skills, role-relevant job-description context, and location. Names, phone numbers, email addresses, LinkedIn URLs, exact birth dates, and other contact details are not included in AI requests. API keys remain server-side.

## Privacy and draft safeguards

- Personal details and user credentials are encrypted at rest with AES-256-GCM.
- Passwords are hashed with scrypt and are never stored in plaintext.
- Authentication sessions use signed HttpOnly, SameSite=Lax cookies; Secure is enabled on Vercel.
- Resume records expire after 24 hours and can be deleted immediately from the workspace.
- Date of birth is never shown in the preview or PDF.
- Regeneration preserves the entered contact details, target platform, and role; it does not create unsupported qualifications.
- Legacy user-provided skills remain separately labeled in a **User-Provided Skills** section when present.
- Platform targeting never implies employment, qualifications, or platform experience.

For production deployment, use HTTPS, a managed secret for the encryption key, persistent encrypted storage, and appropriate access controls for your hosting environment.

## Application structure

- `src/` — React landing page, authentication screens, platform-aware form, responsive studio, live preview, and routing
- `src/platforms.js` — client platform and role options
- `src/auth.jsx` — client session state and logout handling
- `server/auth.js` — scrypt password hashing and signed session cookies
- `server/app.js` — validated API, rate limits, security headers, authentication, and workflow routes
- `server/ai.js` — server-only AI tailoring with validated output and evidence-only skill constraints
- `server/generator.js` — platform/role customization, input schemas, and truthful evidence-based resume generation and PayHero payment verification
- `server/data/platforms.js` — platform and role guidance
- `server/store.js` — encrypted, expiring local personal-detail store
- `server/blob-store.js` — encrypted private Vercel Blob persistence for serverless deployments
- `api/index.js` — Vercel serverless API entry point
- `server/pdf.js` — selectable-text PDFKit renderer with automatic page breaks and continuation labels

## Verification

```bash
npm test
npm run build
```

The automated suite covers account creation, login, logout, session persistence, credential encryption, input validation, platform and role combinations, job-description priority, PayHero amount/reference verification, paid-generation gating, account workflows, input validation, evidence-based generation, multi-platform generation, template changes, deletion, PDF dimensions, text bounds, multi-page output, and Vercel routing.

With the dev server running, browser workflow tests are also available:

```bash
npx playwright install chromium
npm run test:e2e
```

The browser test covers the landing page, account creation, session reloads, logout, multi-platform selection, paid resume generation, all six template switches, resume variant switching, regeneration, personal-detail preservation, responsive layouts, and platform-specific PDF downloads. `npm run test:pdf:visual` renders the downloaded PDF pages into `test-results/` for inspection.
