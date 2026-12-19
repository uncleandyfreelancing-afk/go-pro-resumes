import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { signedInAgent, validPersonal } from './fixtures.js';

process.env.RESUME_DATA_DIR = mkdtempSync(path.join(tmpdir(), 'go-pro-vercel-test-'));
process.env.RESUME_PRICE_KES = '0';
delete process.env.BLOB_READ_WRITE_TOKEN;
delete process.env.ANTHROPIC_API_KEY;
const { default: handler } = await import('../api/index.js');

const personal = validPersonal;

test('Vercel rewrite handler preserves health and nested resume routes', async () => {
  await request(handler).get('/api/index?path=health').expect(200);

  await request(handler).post('/api/index?path=resumes').send(personal).expect(401);
  const agent = await signedInAgent(handler);

  const created = await agent
    .post('/api/index?path=resumes')
    .send(personal)
    .expect(201);
  const resume = created.body.resume;

  const regenerated = await agent
    .post(`/api/index?path=resumes/${resume.id}/regenerate`)
    .send({ personal: resume.personal, currentProfession: resume.profile.professionId, template: 'corporate' })
    .expect(200);
  assert.equal(regenerated.body.resume.profile.professionId, resume.profile.professionId);
  assert.equal(regenerated.body.resume.personal.target.platform, 'outlier');

  await agent
    .patch(`/api/index?path=resumes/${resume.id}/template`)
    .send({ template: 'minimalist' })
    .expect(200);

  await agent
    .post(`/api/index?path=resumes/${resume.id}/pdf`)
    .send({ template: 'minimalist', resume: regenerated.body.resume })
    .expect(200)
    .expect('Content-Type', /application\/pdf/);

  await agent.delete(`/api/index?path=resumes/${resume.id}`).expect(204);
});
