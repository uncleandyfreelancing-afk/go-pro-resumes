import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../server/app.js';
import { ResumeStore } from '../server/store.js';
import { signedInAgent, validPersonal } from './fixtures.js';

test('PayHero checkout charges per selected resume and generates only after confirmed exact payment', async () => {
  const env = { token: process.env.PAYHERO_AUTH_TOKEN, channel: process.env.PAYHERO_CHANNEL_ID, price: process.env.RESUME_PRICE_KES };
  process.env.PAYHERO_AUTH_TOKEN = 'Basic test';
  process.env.PAYHERO_CHANNEL_ID = '16830';
  process.env.RESUME_PRICE_KES = '50';
  const originalFetch = globalThis.fetch;
  let providerCalls = 0;
  let paymentRequest;
  globalThis.fetch = async (url, options = {}) => {
    providerCalls += 1;
    if (String(url).endsWith('/api/v2/payments')) {
      paymentRequest = JSON.parse(options.body);
      return Response.json({ success: true, status: 'QUEUED', reference: 'TEST-REF' }, { status: 201 });
    }
    return Response.json({ reference: 'TEST-REF', external_reference: paymentRequest.external_reference, amount: paymentRequest.amount, status: 'SUCCESS' });
  };
  try {
    const store = new ResumeStore(mkdtempSync(path.join(tmpdir(), 'resume-pay-test-')));
    const app = createApp({ store });
    const agent = await signedInAgent(app);
    const personal = { ...validPersonal, platforms: ['outlier', 'appen'] };
    const started = await agent.post('/api/payments/start').send({ personal, paymentPhone: '0799 876 543' }).expect(201);
    assert.equal(started.body.amount, 600);
    assert.equal(paymentRequest.amount, 600);
    assert.equal(paymentRequest.phone_number, '0799876543');
    assert.equal(paymentRequest.channel_id, 16830);
    assert.equal((await agent.post('/api/resumes').send(personal)).status, 402);
    const status = await agent.get(`/api/payments/${started.body.paymentId}`).expect(200);
    assert.equal(status.body.status, 'paid');
    const generated = await agent.post(`/api/payments/${started.body.paymentId}/generate`).expect(201);
    assert.equal(generated.body.resumes.length, 2);
    assert.equal(generated.body.resume.personal.phone, validPersonal.phone);
    assert.equal(providerCalls, 2);
  } finally {
    globalThis.fetch = originalFetch;
    if (env.token === undefined) delete process.env.PAYHERO_AUTH_TOKEN; else process.env.PAYHERO_AUTH_TOKEN = env.token;
    if (env.channel === undefined) delete process.env.PAYHERO_CHANNEL_ID; else process.env.PAYHERO_CHANNEL_ID = env.channel;
    if (env.price === undefined) delete process.env.RESUME_PRICE_KES; else process.env.RESUME_PRICE_KES = env.price;
  }
});
