import test from 'node:test';
import assert from 'node:assert/strict';
import { generateLocalProfile, generationInputSchema, getEvidenceSkills, personalSchema } from '../server/generator.js';
import { experiencedPersonal, makeTarget, validPersonal } from './fixtures.js';

test('entry-level profiles omit work history and use only supplied education and projects', () => {
  const profile = generateLocalProfile({ personal: validPersonal, target: makeTarget() });
  assert.equal(profile.experience.length, 0);
  assert.match(profile.summary, /Entry-level AI Response Evaluator/);
  assert.match(profile.summary, /Outlier/);
  assert.equal(profile.education.university, 'Example State University');
  assert.equal(profile.projects[0].name, 'Search Quality Research Project');
  assert.equal(profile.certifications.length, 0);
  assert.doesNotMatch(profile.summary, /\d+\+? years/i);
});

test('experienced profiles preserve every supplied employer, achievement, and certification', () => {
  const profile = generateLocalProfile({ personal: experiencedPersonal, target: makeTarget() });
  assert.equal(profile.experience[0].company, 'Northstar Content Services');
  assert.equal(profile.experience[0].position, 'Content Reviewer');
  assert.deepEqual(profile.achievements, ['Maintained 98% quality review accuracy']);
  assert.equal(profile.certifications[0].name, 'Google Data Analytics');
  assert.match(profile.summary, /Content Reviewer at Northstar Content Services/);
});

test('platform and role combinations tailor summaries without adding unsupported skills', () => {
  const combinations = [
    ['outlier', 'ai-trainer'],
    ['appen', 'search-engine-evaluator'],
    ['oneforma', 'ai-data-annotator'],
    ['dataannotation', 'ai-response-evaluator'],
    ['telus-digital', 'online-researcher'],
    ['micro1', 'ai-trainer'],
    ['unshake', 'virtual-assistant'],
  ];
  for (const [platform, role] of combinations) {
    const target = makeTarget({ platform, role });
    const profile = generateLocalProfile({ personal: validPersonal, target });
    const allowed = getEvidenceSkills(validPersonal, target);
    assert.equal(profile.professionId, role);
    assert.ok(profile.summary.length >= 50);
    for (const category of ['core', 'technical', 'tools']) {
      assert.deepEqual(profile.skills[category], allowed[category]);
    }
  }
});

test('job descriptions guide focus without turning requirements into user qualifications', () => {
  const target = makeTarget({ jobDescription: 'We need fact-checking, analytical reasoning, and Python coding experience.' });
  const profile = generateLocalProfile({ personal: validPersonal, target });
  assert.match(profile.summary, /fact-checking|stated role requirements/i);
  assert.equal(profile.skills.technical.includes('Python'), false);
  assert.equal(profile.skills.tools.includes('Outlier'), false);
});

test('generation input requires platforms, custom role names, and complete work entries', () => {
  assert.equal(generationInputSchema.safeParse({ ...validPersonal, platforms: [] }).success, false);
  assert.equal(generationInputSchema.safeParse({ ...validPersonal, role: 'other', customRole: '' }).success, false);
  assert.equal(generationInputSchema.safeParse({ ...validPersonal, background: { ...validPersonal.background, hasExperience: true } }).success, false);
  assert.equal(generationInputSchema.safeParse({ ...validPersonal, platforms: ['outlier', 'appen', 'oneforma'] }).success, true);
});

test('personal validation normalizes contact details and preserves user skills', () => {
  const result = personalSchema.parse({ ...validPersonal, email: 'JORDAN@example.com' });
  assert.equal(result.email, 'jordan@example.com');
  assert.equal(result.phone, '+1 (555) 010-0199');
  assert.deepEqual(result.skills, validPersonal.skills);
  assert.equal(personalSchema.safeParse({ ...validPersonal, linkedin: 'https://example.com/in/jordan' }).success, false);
  assert.equal(personalSchema.safeParse({ ...validPersonal, skills: { core: Array(13).fill('Skill') } }).success, false);
});
