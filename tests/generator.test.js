import test from 'node:test';
import assert from 'node:assert/strict';
import { generateLocalProfile, generationInputSchema, getGeneratedSkills, personalSchema } from '../server/generator.js';
import { experiencedPersonal, makeTarget, validPersonal } from './fixtures.js';
import { getPlatform, PLATFORM_IDS } from '../server/data/platforms.js';

test('automatic background is restored and labeled without the word sample', () => {
  const profile = generateLocalProfile({ personal: validPersonal, target: makeTarget() });
  assert.equal(profile.generatedBackground, true);
  assert.ok(profile.experience.length > 0);
  assert.ok(profile.education);
  assert.ok(profile.projects.length > 0);
  assert.ok(profile.certifications.length > 0);
  assert.match(profile.summary, /^AI Response Evaluator/);
  assert.doesNotMatch(profile.summary, /^Fictional/);
  assert.doesNotMatch(profile.summary, /sample/i);
  assert.match(profile.summary, /Outlier/);
  assert.ok(profile.skills.core.includes('fact-checking'));
});

test('regeneration changes the generated fictional employer set', () => {
  const first = generateLocalProfile({ personal: { ...validPersonal, generationSeed: 0 }, target: makeTarget() });
  const second = generateLocalProfile({ personal: { ...validPersonal, generationSeed: 1 }, target: makeTarget() });
  assert.notEqual(first.experience[0].company, second.experience[0].company);
  assert.equal(second.generatedBackground, true);
});

test('generated experience includes three distinct roles, employers, dates, and achievements', () => {
  const profile = generateLocalProfile({ personal: validPersonal, target: makeTarget() });
  assert.equal(profile.experience.length, 3);
  assert.equal(new Set(profile.experience.map((job) => job.company)).size, 3);
  assert.equal(new Set(profile.experience.map((job) => job.position)).size, 3);
  for (const job of profile.experience) {
    assert.ok(job.responsibilities.length >= 3, 'each role lists responsibilities');
    assert.ok(job.achievements.length >= 1, 'each role lists achievements');
    assert.match(job.startDate, /^[A-Z][a-z]{2} \d{4}$/, 'start dates read like Jan 2023');
    assert.ok(job.location, 'each role has a location');
  }
  assert.equal(profile.certifications.length, 2);
  assert.equal(profile.projects.length, 2);
  assert.ok(profile.education.university && profile.education.university.length > 3);
});

test('experienced profiles preserve every supplied employer, achievement, and certification', () => {
  const profile = generateLocalProfile({ personal: experiencedPersonal, target: makeTarget() });
  assert.equal(profile.generatedBackground, false);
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
    ['alignerr', 'ai-trainer'],
    ['mercor', 'ai-response-evaluator'],
    ['mindrift', 'ai-data-annotator'],
    ['clickworker', 'data-collection-specialist'],
    ['upwork', 'virtual-assistant'],
    ['remote-co', 'online-researcher'],
    ['belay', 'virtual-assistant'],
  ];
  for (const [platform, role] of combinations) {
    const target = makeTarget({ platform, role });
    const profile = generateLocalProfile({ personal: validPersonal, target });
    const allowed = getGeneratedSkills(validPersonal, target, true);
    assert.equal(profile.professionId, role);
    assert.match(profile.summary.toLowerCase(), new RegExp(getPlatform(platform).label.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.ok(profile.summary.length >= 50);
    for (const category of ['core', 'technical', 'tools']) {
      assert.deepEqual(profile.skills[category], allowed[category]);
    }
  }
});

test('every listed platform generates a valid tailored sample', () => {
  assert.ok(PLATFORM_IDS.length >= 60);
  for (const platform of PLATFORM_IDS) {
    const profile = generateLocalProfile({ personal: validPersonal, target: makeTarget({ platform }) });
    assert.equal(profile.generatedBackground, true);
    assert.ok(profile.summary.length >= 50);
    assert.ok(profile.experience.length > 0);
    assert.ok(profile.skills.core.length > 0);
    assert.doesNotMatch(profile.summary, /sample/i);
  }
});

test('job descriptions guide focus without turning requirements into user qualifications', () => {
  const target = makeTarget({ jobDescription: 'We need fact-checking, analytical reasoning, and Python coding experience.' });
  const profile = generateLocalProfile({ personal: validPersonal, target });
  assert.match(profile.summary, /fact-checking|stated role requirements/i);
  assert.equal(profile.skills.core[0], 'fact-checking');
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
  const customSkills = { core: ['Writing'], technical: ['Excel'], tools: ['Google Docs'] };
  const result = personalSchema.parse({ ...validPersonal, email: 'JORDAN@example.com', skills: customSkills });
  assert.equal(result.email, 'jordan@example.com');
  assert.equal(result.phone, validPersonal.phone);
  assert.deepEqual(result.skills, customSkills);
  assert.equal(personalSchema.safeParse({ ...validPersonal, linkedin: 'https://example.com/in/jordan' }).success, false);
  assert.equal(personalSchema.safeParse({ ...validPersonal, skills: { core: Array(13).fill('Skill') } }).success, false);
});
