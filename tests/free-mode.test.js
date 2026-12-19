import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { signedInAgent, validPersonal } from './fixtures.js';

process.env.RESUME_PRICE_KES = '0';
const { createApp } = await import('../server/app.js');
const { ResumeStore } = await import('../server/store.js');

test('zero-price mode generates resume directly and disables PayHero checkout', async () => {
  const store = new ResumeStore(mkdtempSync(path.join(tmpdir(), 'resume-free-test-')));
  const app = createApp({ store });
  const health = await request(app).get('/api/health').expect(200);
  assert.equal(health.body.pricePerResume, 0);
  const agent = await signedInAgent(app);
  const generated = await agent.post('/api/resumes').send(validPersonal).expect(201);
  assert.equal(generated.body.resume.personal.fullName, validPersonal.fullName);
  assert.equal(generated.body.resumes.length, 1);
  await agent.post('/api/payments/start').send({ personal: validPersonal, paymentPhone: '0712345678' }).expect(409);
});
