import request from 'supertest';

export function makeTarget(overrides = {}) {
  return {
    platform: 'outlier',
    role: 'ai-response-evaluator',
    customRole: '',
    jobDescription: '',
    ...overrides,
  };
}

// Most workspace endpoints require a signed-in session. Tests that exercise those
// routes create an agent, sign up, and reuse the session cookie across requests.
export async function signedInAgent(app, account = {}) {
  const agent = request.agent(app);
  const credentials = {
    name: 'Jordan Taylor',
    email: 'jordan@example.com',
    password: 'SamplePass123',
    ...account,
  };
  await agent.post('/api/auth/signup').send(credentials).expect(201);
  return agent;
}

export const validPersonal = {
  fullName: 'Jordan Taylor',
  dob: '1990-06-15',
  phone: '0712 345 678',
  email: 'jordan@example.com',
  linkedin: 'https://www.linkedin.com/in/jordan-sample',
  location: 'Austin, TX',
  skills: { core: [], technical: [], tools: [] },
  platforms: ['outlier'],
  role: 'ai-response-evaluator',
  customRole: '',
  jobDescription: '',
  background: {
    hasExperience: false,
    experience: [],
    education: null,
    certifications: [],
    projects: [],
  },
  target: makeTarget(),
};

export const experiencedPersonal = {
  ...validPersonal,
  skills: { core: ['Writing', 'Editing'], technical: ['Excel'], tools: ['Google Docs'] },
  background: {
    ...validPersonal.background,
    hasExperience: true,
    experience: [{
      company: 'Northstar Content Services',
      position: 'Content Reviewer',
      startDate: 'Jan 2024',
      endDate: 'Present',
      location: 'Remote',
      responsibilities: ['Reviewed online content for accuracy and relevance'],
      achievements: ['Maintained 98% quality review accuracy'],
    }],
    certifications: [{ name: 'Google Data Analytics', issuer: 'Google', year: '2023' }],
    projects: [],
    education: {
      degree: 'B.A. in English',
      university: 'Example State University',
      location: 'Austin, TX',
      graduationYear: '2024',
      highlights: ['Research methods and academic writing'],
    },
  },
};

export async function signedIn(app, email = 'tester@example.com') {
  const { default: request } = await import('supertest');
  const agent = request.agent(app);
  const credentials = { email, password: 'SamplePass123' };
  const created = await agent.post('/api/auth/signup').send({ name: 'Test User', ...credentials });
  if (created.status === 409) await agent.post('/api/auth/login').send(credentials);
  return agent;
}
