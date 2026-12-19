import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { generateProfile } from './ai.js';
import { generationInputSchema, personalSchema, profileSchema, TEMPLATES } from './generator.js';
import { PLATFORM_IDS, ROLE_IDS } from './data/platforms.js';
import { createResumePdf } from './pdf.js';
import { ResumeStore } from './store.js';
import { VercelBlobStore } from './blob-store.js';
import { clearedSessionCookie, createSessionToken, getSessionUser, hashPassword, sessionCookie, verifyPassword } from './auth.js';

const priceSetting = process.env.RESUME_PRICE_KES;
const configuredPrice = priceSetting === undefined ? 300 : Number(priceSetting);
const PRICE_PER_RESUME = Number.isInteger(configuredPrice) && configuredPrice >= 0 ? configuredPrice : 300;
const idSchema = z.string().uuid();
const paymentIdSchema = z.string().uuid();
function validPaymentId(req, res, next) { if (!paymentIdSchema.safeParse(req.params.id).success) return res.status(404).json({ error: 'Payment session not found.' }); next(); }
function normalizeKenyanPaymentPhone(value) {
  if (typeof value !== 'string') return null;
  const digits = value.replace(/\D/g, '');
  if (!/^(?:254|0)?(?:7|1)\d{8}$/.test(digits)) return null;
  const national = digits.startsWith('254') ? digits.slice(3) : digits.startsWith('0') ? digits.slice(1) : digits;
  return `0${national}`;
}
const templateSchema = z.enum(TEMPLATES);
const passwordSchema = z.string().min(8, 'Use at least 8 characters.').max(72, 'Password must be 72 characters or fewer.').regex(/[A-Za-z]/, 'Include at least one letter.').regex(/\d/, 'Include at least one number.');
const loginSchema = z.object({
  email: personalSchema.shape.email,
  password: passwordSchema,
});
const signupSchema = loginSchema.extend({
  name: personalSchema.shape.fullName,
});

function validationFields(error) {
  return Object.fromEntries(error.issues.map((issue) => [issue.path[0] || 'form', issue.message]));
}

function publicResume(record) {
  return {
    id: record.id,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    personal: record.personal,
    profile: record.profile,
    generationMode: record.generationMode,
    fictional: Boolean(record.profile.generatedBackground),
    draft: true,
    notice: record.profile.generatedBackground
      ? 'Employment, education, certifications, projects, and competencies are fictional generated content. Contact details are user-provided.'
      : 'Background comes from user input. Platform targeting does not imply employment or qualifications.',
    template: record.template,
  };
}

function validId(req, res, next) {
  if (!idSchema.safeParse(req.params.id).success) return res.status(404).json({ error: 'Resume sample not found or expired.' });
  next();
}

export function createApp({ store = process.env.BLOB_READ_WRITE_TOKEN ? new VercelBlobStore() : new ResumeStore() } = {}) {
  const app = express();
  app.locals.store = store;
  app.disable('x-powered-by');
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'", 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'", 'ws:', 'wss:'],
        scriptSrc: ["'self'"],
      },
    },
    crossOriginResourcePolicy: { policy: 'same-origin' },
  }));
  app.use(express.json({ limit: '20kb' }));
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  const generationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 40,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => res.status(429).json({ error: 'Too many generation requests. Please try again in a few minutes.' }),
  });
  const downloadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 80,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  });
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => res.status(429).json({ error: 'Too many sign-in attempts. Please try again in a few minutes.' }),
  });

  function issueSession(res, req, user) {
    const secure = Boolean(process.env.VERCEL) || process.env.COOKIE_SECURE === 'true';
    res.set('Set-Cookie', sessionCookie(createSessionToken(user, store.sessionSecret()), secure));
  }

  // Every workspace action (generate, regenerate, template, pdf, delete) requires a signed-in account.
  function requireSession(req, res, next) {
    const session = getSessionUser(req, store.sessionSecret());
    if (!session) return res.status(401).json({ error: 'Please log in or create an account to continue.', code: 'AUTH_REQUIRED' });
    req.sessionUser = session;
    next();
  }

  app.get('/api/auth/me', (req, res) => {
    const session = getSessionUser(req, store.sessionSecret());
    res.json({ user: session ? { id: session.sub, email: session.email, name: session.name } : null });
  });

  app.post('/api/auth/signup', authLimiter, async (req, res, next) => {
    try {
      const parsed = signupSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Please check the highlighted fields.', fields: validationFields(parsed.error) });
      const passwordHash = await hashPassword(parsed.data.password);
      const user = await store.createUser({ ...parsed.data, passwordHash });
      issueSession(res, req, user);
      res.status(201).json({ user });
    } catch (error) {
      if (error.code === 'EMAIL_EXISTS') return res.status(409).json({ error: 'An account with this email already exists. Try logging in.' });
      next(error);
    }
  });

  app.post('/api/auth/login', authLimiter, async (req, res, next) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Please check the highlighted fields.', fields: validationFields(parsed.error) });
      const user = await store.findUserByEmail(parsed.data.email);
      if (!user || !await verifyPassword(parsed.data.password, user.passwordHash)) return res.status(401).json({ error: 'Invalid email or password.' });
      issueSession(res, req, user);
      res.json({ user: { id: user.id, name: user.name, email: user.email } });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    const secure = Boolean(process.env.VERCEL) || process.env.COOKIE_SECURE === 'true';
    res.set('Set-Cookie', clearedSessionCookie(secure));
    res.json({ user: null });
  });

  app.get('/api/auth/google', (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!clientId || !clientSecret) return res.redirect('/login?error=google_not_configured');
    const proto = req.get('x-forwarded-proto') || (process.env.VERCEL ? 'https' : req.protocol);
    const redirectUri = `${proto}://${req.get('host')}/api/auth/google/callback`;
    const state = randomUUID();
    const secure = Boolean(process.env.VERCEL) || process.env.COOKIE_SECURE === 'true';
    res.set('Set-Cookie', `gpr_oauth_state=${encodeURIComponent(state)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=600${secure ? '; Secure' : ''}`);
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account',
    });
    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  });

  app.get('/api/auth/google/callback', async (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const secure = Boolean(process.env.VERCEL) || process.env.COOKIE_SECURE === 'true';
    const clearState = `gpr_oauth_state=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure ? '; Secure' : ''}`;
    try {
      if (!clientId || !clientSecret) {
        res.append('Set-Cookie', clearState);
        return res.redirect('/login?error=google_not_configured');
      }
      const code = typeof req.query.code === 'string' ? req.query.code : '';
      const state = typeof req.query.state === 'string' ? req.query.state : '';
      const cookies = Object.fromEntries((req.headers.cookie || '').split(';').map((part) => {
        const index = part.indexOf('=');
        return index === -1 ? [part.trim(), ''] : [part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1))];
      }));
      if (!code || !state || state !== cookies.gpr_oauth_state) {
        res.append('Set-Cookie', clearState);
        return res.redirect('/login?error=google_failed');
      }
      const proto = req.get('x-forwarded-proto') || (process.env.VERCEL ? 'https' : req.protocol);
      const redirectUri = `${proto}://${req.get('host')}/api/auth/google/callback`;
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
        signal: AbortSignal.timeout(15000),
      });
      const tokenData = await tokenRes.json().catch(() => ({}));
      if (!tokenRes.ok || !tokenData.access_token) {
        res.append('Set-Cookie', clearState);
        return res.redirect('/login?error=google_failed');
      }
      const profileRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
        signal: AbortSignal.timeout(15000),
      });
      const profile = await profileRes.json().catch(() => ({}));
      if (!profileRes.ok || !profile.email || profile.email_verified === false) {
        res.append('Set-Cookie', clearState);
        return res.redirect('/login?error=google_failed');
      }
      const email = String(profile.email).trim().toLowerCase();
      const name = String(profile.name || email.split('@')[0]).trim().slice(0, 120) || 'Google User';
      let user = await store.findUserByEmail(email);
      if (!user) {
        const passwordHash = await hashPassword(`${randomUUID()}${randomUUID()}`);
        user = await store.createUser({ name, email, passwordHash });
      }
      res.append('Set-Cookie', clearState);
      issueSession(res, req, { id: user.id, name: user.name, email: user.email });
      res.redirect('/app');
    } catch {
      res.append('Set-Cookie', clearState);
      res.redirect('/login?error=google_failed');
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', platforms: PLATFORM_IDS.length, roles: ROLE_IDS.length, templates: TEMPLATES, pricePerResume: PRICE_PER_RESUME, aiConfigured: Boolean(process.env.ANTHROPIC_API_KEY) });
  });

  app.post('/api/payments/start', requireSession, generationLimiter, async (req, res, next) => {
    try {
      if (PRICE_PER_RESUME === 0) return res.status(409).json({ error: 'Checkout is disabled while free test mode is active.' });
      const parsed = generationInputSchema.safeParse(req.body?.personal);
      if (!parsed.success) return res.status(400).json({ error: 'Please check the highlighted fields.', fields: validationFields(parsed.error) });
      const paymentPhone = normalizeKenyanPaymentPhone(req.body?.paymentPhone);
      if (!paymentPhone) return res.status(400).json({ error: 'Enter a valid Kenyan M-Pesa phone number.', fields: { paymentPhone: 'Enter the Kenyan M-Pesa number that should receive the payment prompt.' } });
      const authToken = process.env.PAYHERO_AUTH_TOKEN;
      const channelId = process.env.PAYHERO_CHANNEL_ID;
      if (!authToken || !/^\d+$/.test(channelId || '')) return res.status(503).json({ error: 'PayHero is not configured yet. Please try again later.' });

      const paymentId = randomUUID();
      const expectedAmount = parsed.data.platforms.length * PRICE_PER_RESUME;
      const payment = await store.createPayment({ id: paymentId, personal: parsed.data, expectedAmount });
      const gatewayResponse = await fetch('https://backend.payhero.co.ke/api/v2/payments', {
        method: 'POST',
        headers: { Authorization: authToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: expectedAmount,
          phone_number: paymentPhone,
          channel_id: Number(channelId),
          provider: 'm-pesa',
          external_reference: `resume-${paymentId}`,
          customer_name: parsed.data.fullName,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const gateway = await gatewayResponse.json().catch(() => ({}));
      if (!gatewayResponse.ok || gateway.success !== true || !gateway.reference) {
        await store.updatePayment(paymentId, { status: 'failed' });
        const providerMessage = [gateway.error_message, gateway.message, gateway.error, gateway.detail]
          .find((value) => typeof value === 'string' && value.trim());
        const safeMessage = providerMessage
          ? providerMessage.replace(/[\r\n\t]+/g, ' ').replace(/(?:Basic\s+)?[A-Za-z0-9+/=_-]{28,}/g, '[redacted]').slice(0, 180)
          : '';
        return res.status(502).json({ error: safeMessage ? `PayHero could not start the payment: ${safeMessage}` : 'PayHero did not accept the payment request. Check the M-Pesa number, channel, and PayHero account settings.' });
      }
      await store.updatePayment(paymentId, { gatewayReference: String(gateway.reference), status: 'pending' });
      res.status(201).json({ paymentId, amount: expectedAmount, status: 'pending', message: 'Check your phone and enter your M-Pesa PIN to pay.' });
    } catch (error) { next(error); }
  });

  async function refreshPayHeroPayment(payment) {
    if (!payment?.gatewayReference) return payment;
    const response = await fetch(`https://backend.payhero.co.ke/api/v2/transaction-status?reference=${encodeURIComponent(payment.gatewayReference)}`, {
      headers: { Authorization: process.env.PAYHERO_AUTH_TOKEN },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return payment;
    const result = await response.json().catch(() => ({}));
    if (String(result.reference || '') !== payment.gatewayReference) return payment;
    if (String(result.status || '').toUpperCase() === 'SUCCESS') {
      if (Number(result.amount) !== Number(payment.expectedAmount) || String(result.external_reference || '') !== `resume-${payment.id}`) {
        return await store.updatePayment(payment.id, { status: 'mismatch' });
      }
      return await store.updatePayment(payment.id, { status: 'paid', paidAt: result.transaction_date || new Date().toISOString() });
    }
    if (['FAILED', 'CANCELLED'].includes(String(result.status || '').toUpperCase())) {
      return await store.updatePayment(payment.id, { status: 'failed' });
    }
    return payment;
  }

  app.get('/api/payments/:id', requireSession, validPaymentId, async (req, res, next) => {
    try {
      const payment = await store.getPayment(req.params.id);
      if (!payment) return res.status(404).json({ error: 'Payment session not found or expired.' });
      const current = payment.status === 'pending' ? await refreshPayHeroPayment(payment) : payment;
      res.json({ status: current.status, amount: current.expectedAmount, paidAt: current.paidAt || null });
    } catch (error) { next(error); }
  });

  app.post('/api/payments/:id/generate', requireSession, validPaymentId, generationLimiter, async (req, res, next) => {
    try {
      let payment = await store.getPayment(req.params.id);
      if (!payment) return res.status(404).json({ error: 'Payment session not found or expired.' });
      if (payment.status === 'pending') payment = await refreshPayHeroPayment(payment);
      if (payment.status !== 'paid' && payment.status !== 'generated') return res.status(402).json({ error: 'Payment has not been confirmed yet.' });
      if (payment.status === 'generated' && payment.resumeIds?.length) {
        const saved = await Promise.all(payment.resumeIds.map((id) => store.get(id)));
        const resumes = saved.filter(Boolean).map(publicResume);
        if (resumes.length === payment.resumeIds.length) return res.json({ resume: resumes[0], resumes });
      }
      const resumes = [];
      for (const platform of payment.personal.platforms) {
        const target = { platform, role: payment.personal.role, customRole: payment.personal.customRole, jobDescription: payment.personal.jobDescription };
        const personal = { ...payment.personal, target };
        const { profile, generationMode } = await generateProfile({ personal, target });
        resumes.push(publicResume(await store.create({ personal, profile, generationMode })));
      }
      await store.updatePayment(payment.id, { status: 'generated', resumeIds: resumes.map((item) => item.id) });
      res.status(201).json({ resume: resumes[0], resumes });
    } catch (error) { next(error); }
  });

  app.post('/api/resumes', requireSession, generationLimiter, async (req, res, next) => {
    if (PRICE_PER_RESUME !== 0) return res.status(402).json({ error: `Resume generation requires confirmed payment of KSh ${PRICE_PER_RESUME} per resume.` });
    try {
      const parsed = generationInputSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Please check the highlighted fields.', fields: validationFields(parsed.error) });
      const resumes = [];
      for (const platform of parsed.data.platforms) {
        const target = { platform, role: parsed.data.role, customRole: parsed.data.customRole, jobDescription: parsed.data.jobDescription };
        const personal = { ...parsed.data, target };
        const { profile, generationMode } = await generateProfile({ personal, target });
        resumes.push(publicResume(await store.create({ personal, profile, generationMode })));
      }
      res.status(201).json({ resume: resumes[0], resumes });
    } catch (error) { next(error); }
  });

  app.post('/api/resumes/:id/regenerate', requireSession, validId, generationLimiter, async (req, res, next) => {
    try {
      const existing = await store.get(req.params.id);
      let personal = existing?.personal;

      // Serverless storage can be replaced between requests. The browser keeps the
      // current sample, so validated fallback data can recreate it without loss.
      if (!existing) {
        const fallback = personalSchema.safeParse(req.body?.personal);
        if (!fallback.success) return res.status(404).json({ error: 'This sample has expired. Please create a new one.' });
        personal = fallback.data;
      }

      const target = personal.target || {
        platform: (personal.platforms || [])[0] || 'other',
        role: personal.role || 'ai-trainer',
        customRole: personal.customRole || '',
        jobDescription: personal.jobDescription || '',
      };
      personal = {
        ...personal,
        skills: { core: [], technical: [], tools: [], ...personal.skills },
        target,
      };
      if (!personal.background) {
        const legacy = existing?.profile;
        personal.background = {
          hasExperience: Boolean(legacy?.experience?.length),
          experience: (legacy?.experience || []).map((job) => ({
            ...job,
            achievements: job.achievements || (job.achievement ? [job.achievement] : []),
          })),
          education: legacy?.education ? {
            ...legacy.education,
            graduationYear: legacy.education.graduationYear ? String(legacy.education.graduationYear) : '',
          } : null,
          certifications: (legacy?.certifications || []).map((certification) => ({
            ...certification,
            year: certification.year ? String(certification.year) : '',
          })),
          projects: legacy?.projects || [],
        };
      }
      personal.generationSeed = (personal.generationSeed || 0) + 1;
      const { profile, generationMode } = await generateProfile({ personal, target });
      let resume = existing
        ? await store.replaceProfile(req.params.id, profile, generationMode, personal)
        : await store.create({ personal, profile, generationMode });
      const requestedTemplate = templateSchema.safeParse(req.body?.template);
      if (!existing && requestedTemplate.success) resume = await store.setTemplate(resume.id, requestedTemplate.data);
      res.json({ resume: publicResume(resume) });
    } catch (error) {
      next(error);
    }
  });

  app.patch('/api/resumes/:id/template', requireSession, validId, async (req, res, next) => {
    try {
      const parsed = templateSchema.safeParse(req.body.template);
      if (!parsed.success) return res.status(400).json({ error: 'Choose a valid resume template.' });
      const resume = await store.setTemplate(req.params.id, parsed.data);
      if (!resume) return res.status(404).json({ error: 'This sample has expired. Please create a new one.' });
      res.json({ template: resume.template });
    } catch (error) {
      next(error);
    }
  });

  app.post('/api/resumes/:id/pdf', requireSession, validId, downloadLimiter, async (req, res, next) => {
    try {
      const existing = await store.get(req.params.id);
      let personal = existing?.personal;
      let profile = existing?.profile;

      if (!existing) {
        const fallbackPersonal = personalSchema.safeParse(req.body?.resume?.personal);
        const fallbackProfile = profileSchema.safeParse(req.body?.resume?.profile);
        if (!fallbackPersonal.success || !fallbackProfile.success) return res.status(404).json({ error: 'This sample has expired. Please create a new one.' });
        personal = fallbackPersonal.data;
        profile = fallbackProfile.data;
      }

      const parsed = templateSchema.safeParse(req.body.template || existing?.template);
      if (!parsed.success) return res.status(400).json({ error: 'Choose a valid resume template.' });
      const pdf = await createResumePdf({ personal, profile, template: parsed.data });
      const targetSuffix = personal.target ? `-${personal.target.platform}-${personal.target.role}` : '';
      const safeName = `${personal.fullName}${targetSuffix}`.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 100) || 'resume';
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Length': pdf.length,
        'Content-Disposition': `attachment; filename="${safeName}-resume.pdf"`,
        'X-Content-Type-Options': 'nosniff',
      });
      res.send(pdf);
    } catch (error) {
      next(error);
    }
  });

  app.delete('/api/resumes/:id', requireSession, validId, async (req, res, next) => {
    try {
      if (!await store.delete(req.params.id)) return res.status(404).json({ error: 'Resume sample not found or already removed.' });
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  app.use('/api', (_req, res) => res.status(404).json({ error: 'API endpoint not found.' }));

  const dist = path.resolve('dist');
  if (existsSync(dist)) {
    app.use(express.static(dist, { maxAge: '1h', index: false }));
    app.use((req, res, next) => {
      if (req.method !== 'GET') return next();
      res.sendFile(path.join(dist, 'index.html'));
    });
  }

  app.use((error, _req, res, _next) => {
    console.error('Request failed:', error.message);
    if (res.headersSent) return _next(error);
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body must be valid JSON.' });
    res.status(500).json({ error: 'Something went wrong while creating your sample. Please try again.' });
  });

  return app;
}
