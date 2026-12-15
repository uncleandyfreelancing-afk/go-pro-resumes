import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../server/app.js';
import { ResumeStore } from '../server/store.js';

delete process.env.ANTHROPIC_API_KEY;

const personal = {
  fullName: 'Jordan Taylor',
  dob: '1990-06-15',
  phone: '(555) 010-0199',
  email: 'jordan@example.com',
  linkedin: 'https://www.linkedin.com/in/jordan-sample',
  skills: { core: ['Leadership'], technical: ['SQL'], tools: ['Figma'] },
};

function setup() {
  const directory = mkdtempSync(path.join(tmpdir(), 'go-pro-test-'));
  const store = new ResumeStore(directory);
  return { app: createApp({ store }), store, directory };
}

function binaryParser(response, callback) {
  const chunks = [];
  response.on('data', (chunk) => chunks.push(chunk));
  response.on('end', () => callback(null, Buffer.concat(chunks)));
}

test('complete generate, regenerate, template, PDF, and delete workflow', async () => {
  const { app, directory } = setup();
  const created = await request(app).post('/api/resumes').send(personal).expect(201);
  const original = created.body.resume;
  assert.ok(original.id);
  assert.equal(original.fictional, true);
  assert.equal(original.personal.fullName, personal.fullName);
  assert.ok(original.profile.experience.length >= 2);

  const storedText = readFileSync(path.join(directory, 'resumes.json'), 'utf8');
  assert.doesNotMatch(storedText, /Jordan Taylor/);
  assert.doesNotMatch(storedText, /jordan@example\.com/);
  assert.doesNotMatch(storedText, /555.*010.*0199/);

  const regenerated = await request(app).post(`/api/resumes/${original.id}/regenerate`).expect(200);
  assert.notEqual(regenerated.body.resume.profile.professionId, original.profile.professionId);
  assert.deepEqual(regenerated.body.resume.personal, original.personal);

  await request(app).patch(`/api/resumes/${original.id}/template`).send({ template: 'technical' }).expect(200, { template: 'technical' });
  await request(app).patch(`/api/resumes/${original.id}/template`).send({ template: 'unknown' }).expect(400);

  const pdf = await request(app)
    .post(`/api/resumes/${original.id}/pdf`)
    .send({ template: 'creative' })
    .buffer(true)
    .parse(binaryParser)
    .expect(200)
    .expect('Content-Type', /application\/pdf/);
  assert.equal(pdf.body.subarray(0, 5).toString(), '%PDF-');
  assert.ok(pdf.body.length > 5000);

  await request(app).delete(`/api/resumes/${original.id}`).expect(204);
  await request(app).post(`/api/resumes/${original.id}/regenerate`).expect(404);
});

test('API returns field-level errors and does not create invalid records', async () => {
  const { app, store } = setup();
  const response = await request(app).post('/api/resumes').send({ ...personal, email: 'bad', phone: '12', linkedin: 'https://example.com/in/test' }).expect(400);
  assert.ok(response.body.fields.email);
  assert.ok(response.body.fields.phone);
  assert.ok(response.body.fields.linkedin);
  assert.equal(store.records.size, 0);
});

test('serverless fallback preserves regeneration and PDF export after storage loss', async () => {
  const { app } = setup();
  const created = await request(app).post('/api/resumes').send(personal).expect(201);
  const original = created.body.resume;
  await request(app).delete(`/api/resumes/${original.id}`).expect(204);

  const regenerated = await request(app)
    .post(`/api/resumes/${original.id}/regenerate`)
    .send({ personal: original.personal, currentProfession: original.profile.professionId, template: 'executive' })
    .expect(200);
  assert.notEqual(regenerated.body.resume.profile.professionId, original.profile.professionId);
  assert.deepEqual(regenerated.body.resume.personal, original.personal);
  assert.equal(regenerated.body.resume.template, 'executive');

  const replacement = regenerated.body.resume;
  await request(app).delete(`/api/resumes/${replacement.id}`).expect(204);
  const pdf = await request(app)
    .post(`/api/resumes/${replacement.id}/pdf`)
    .send({ template: 'modern', resume: replacement })
    .buffer(true)
    .parse(binaryParser)
    .expect(200);
  assert.equal(pdf.body.subarray(0, 5).toString(), '%PDF-');
});

test('health endpoint reports capabilities without exposing secrets', async () => {
  const { app } = setup();
  const response = await request(app).get('/api/health').expect(200);
  assert.equal(response.body.status, 'ok');
  assert.equal(response.body.professions, 17);
  assert.equal(response.body.templates.length, 6);
  assert.equal(Object.hasOwn(response.body, 'apiKey'), false);
});
