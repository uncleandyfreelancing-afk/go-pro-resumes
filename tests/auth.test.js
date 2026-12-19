import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../server/app.js';
import { ResumeStore } from '../server/store.js';

const account = { name: 'Jordan Taylor', email: 'jordan@example.com', password: 'SamplePass123' };

function setup() {
  const directory = mkdtempSync(path.join(tmpdir(), 'go-pro-auth-test-'));
  const store = new ResumeStore(directory);
  return { app: createApp({ store }), directory };
}

test('sign-up, session, logout, and login workflow protects credentials', async () => {
  const { app, directory } = setup();
  const agent = request.agent(app);
  const created = await agent.post('/api/auth/signup').send(account).expect(201);
  assert.equal(created.body.user.email, account.email);
  assert.match(created.headers['set-cookie'][0], /HttpOnly/);
  assert.match(created.headers['set-cookie'][0], /SameSite=Lax/);

  const me = await agent.get('/api/auth/me').expect(200);
  assert.equal(me.body.user.name, account.name);

  const stored = readFileSync(path.join(directory, 'users.json'), 'utf8');
  assert.doesNotMatch(stored, /jordan@example\.com/);
  assert.doesNotMatch(stored, /SamplePass123/);
  assert.doesNotMatch(stored, /scrypt:/);

  await agent.post('/api/auth/logout').expect(200);
  assert.equal((await agent.get('/api/auth/me')).body.user, null);
  await agent.post('/api/auth/login').send({ email: account.email, password: 'WrongPass123' }).expect(401);
  await agent.post('/api/auth/login').send({ email: account.email, password: account.password }).expect(200);
  assert.equal((await agent.get('/api/auth/me')).body.user.email, account.email);
  await request(app).post('/api/auth/signup').send(account).expect(409);
});

test('authentication validates email, name, and password strength', async () => {
  const { app } = setup();
  const response = await request(app).post('/api/auth/signup').send({ name: 'J', email: 'bad', password: 'short' }).expect(400);
  assert.ok(response.body.fields.name);
  assert.ok(response.body.fields.email);
  assert.ok(response.body.fields.password);
  assert.equal((await request(app).get('/api/auth/me')).body.user, null);
});

test('resume creation requires a signed-in account', async () => {
  const { app } = setup();
  const { validPersonal } = await import('./fixtures.js');
  const denied = await request(app).post('/api/resumes').send(validPersonal).expect(401);
  assert.match(denied.body.error, /log in/i);
  await request(app).post('/api/payments/start').send({ personal: validPersonal, paymentPhone: '0712345678' }).expect(401);
});
