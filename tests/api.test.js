import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { signedInAgent, validPersonal } from './fixtures.js';
import { PLATFORM_IDS } from '../server/data/platforms.js';

delete process.env.ANTHROPIC_API_KEY;
process.env.RESUME_PRICE_KES = '0';
const { createApp } = await import('../server/app.js');
const { ResumeStore } = await import('../server/store.js');

const personal = { ...validPersonal, platforms: ['outlier', 'appen'] };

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

test('multi-platform generation, regeneration, template, PDF, and delete workflow', async () => {
  const { app, directory } = setup();
  const agent = await signedInAgent(app);
  const created = await agent.post('/api/resumes').send(personal).expect(201);
  assert.equal(created.body.resumes.length, 2);
  const [outlier, appen] = created.body.resumes;
  assert.equal(outlier.personal.target.platform, 'outlier');
  assert.equal(appen.personal.target.platform, 'appen');
  assert.notEqual(outlier.profile.summary, appen.profile.summary);
  assert.equal(outlier.draft, true);
  assert.equal(outlier.fictional, true);
  assert.ok(outlier.profile.experience.length > 0);
  assert.equal(outlier.profile.generatedBackground, true);

  const storedText = readFileSync(path.join(directory, 'resumes.json'), 'utf8');
  assert.doesNotMatch(storedText, /Jordan Taylor/);
  assert.doesNotMatch(storedText, /jordan@example\.com/);

  const regenerated = await agent.post(`/api/resumes/${outlier.id}/regenerate`).expect(200);
  assert.equal(regenerated.body.resume.personal.target.platform, 'outlier');
  assert.equal(regenerated.body.resume.profile.professionId, 'ai-response-evaluator');
  assert.deepEqual(regenerated.body.resume.personal, { ...outlier.personal, generationSeed: 1 });

  await agent.patch(`/api/resumes/${outlier.id}/template`).send({ template: 'technical' }).expect(200, { template: 'technical' });
  await agent.patch(`/api/resumes/${outlier.id}/template`).send({ template: 'unknown' }).expect(400);

  const pdf = await agent
    .post(`/api/resumes/${outlier.id}/pdf`)
    .send({ template: 'creative', resume: regenerated.body.resume })
    .buffer(true)
    .parse(binaryParser)
    .expect(200)
    .expect('Content-Type', /application\/pdf/);
  assert.equal(pdf.body.subarray(0, 5).toString(), '%PDF-');
  assert.match(pdf.headers['content-disposition'], /outlier/);

  await agent.delete(`/api/resumes/${outlier.id}`).expect(204);
  await agent.post(`/api/resumes/${outlier.id}/regenerate`).expect(404);
});

test('serverless fallback preserves target, background, and PDF export after storage loss', async () => {
  const { app } = setup();
  const agent = await signedInAgent(app);
  const created = await agent.post('/api/resumes').send({ ...personal, platforms: ['outlier'] }).expect(201);
  const original = created.body.resume;
  await agent.delete(`/api/resumes/${original.id}`).expect(204);

  const regenerated = await agent
    .post(`/api/resumes/${original.id}/regenerate`)
    .send({ personal: original.personal, template: 'executive' })
    .expect(200);
  assert.equal(regenerated.body.resume.personal.target.platform, 'outlier');
  assert.deepEqual(regenerated.body.resume.personal, { ...original.personal, generationSeed: 1 });
  assert.equal(regenerated.body.resume.template, 'executive');

  const replacement = regenerated.body.resume;
  await agent.delete(`/api/resumes/${replacement.id}`).expect(204);
  const pdf = await agent
    .post(`/api/resumes/${replacement.id}/pdf`)
    .send({ template: 'modern', resume: replacement })
    .buffer(true)
    .parse(binaryParser)
    .expect(200);
  assert.equal(pdf.body.subarray(0, 5).toString(), '%PDF-');
});

test('legacy saved resumes regenerate with their supplied background preserved', async () => {
  const { app, store } = setup();
  const agent = await signedInAgent(app);
  const legacyPersonal = {
    fullName: 'Jordan Taylor', dob: '1990-06-15', phone: '+1 (555) 010-0199', email: 'jordan@example.com', linkedin: '',
    skills: { core: ['Writing'], technical: ['Excel'], tools: [] },
  };
  const legacyProfile = {
    professionId: 'software-engineer', title: 'Software Engineer', summary: 'Legacy saved resume summary for compatibility testing.',
    location: { city: 'Austin', state: 'Texas', stateCode: 'TX' },
    experience: [{ company: 'Provided Employer', position: 'Content Reviewer', startDate: 'Jan 2023', endDate: 'Present', location: 'Remote', responsibilities: ['Reviewed content for accuracy'], achievement: 'Maintained consistent quality' }],
    education: { degree: 'B.A. in English', university: 'Example State University', location: 'Austin, TX', graduationYear: 2020, highlights: [] },
    skills: { core: ['Writing'], technical: ['Excel'], tools: [] },
    certifications: [{ name: 'Provided Certificate', issuer: 'Provided Issuer', year: 2022 }],
    achievements: ['Maintained consistent quality'],
  };
  const saved = await store.create({ personal: legacyPersonal, profile: legacyProfile, generationMode: 'builtin' });
  const regenerated = await agent.post(`/api/resumes/${saved.id}/regenerate`).expect(200);
  assert.equal(regenerated.body.resume.profile.experience[0].company, 'Provided Employer');
  assert.deepEqual(regenerated.body.resume.profile.experience[0].achievements, ['Maintained consistent quality']);
  assert.equal(regenerated.body.resume.profile.education.graduationYear, '2020');
  assert.equal(regenerated.body.resume.profile.certifications[0].year, '2022');
});

test('API returns field-level errors and does not create invalid records', async () => {
  const { app, store } = setup();
  const agent = await signedInAgent(app);
  const response = await agent.post('/api/resumes').send({ ...personal, platforms: [], email: 'bad', phone: '12', linkedin: 'https://example.com/in/test' }).expect(400);
  assert.ok(response.body.fields.email);
  assert.ok(response.body.fields.phone);
  assert.ok(response.body.fields.linkedin);
  assert.ok(response.body.fields.platforms);
  assert.equal(store.records.size, 0);
});

test('health endpoint reports platform capabilities without exposing secrets', async () => {
  const { app } = setup();
  const response = await request(app).get('/api/health').expect(200);
  assert.equal(response.body.status, 'ok');
  assert.equal(response.body.platforms, PLATFORM_IDS.length);
  assert.equal(response.body.roles, 11);
  assert.equal(response.body.templates.length, 6);
  assert.equal(Object.hasOwn(response.body, 'apiKey'), false);
});
