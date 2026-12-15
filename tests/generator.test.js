import test from 'node:test';
import assert from 'node:assert/strict';
import { generateLocalProfile, personalSchema } from '../server/generator.js';
import { professions } from '../server/data/professions.js';
import { locations } from '../server/data/locations.js';

const validPersonal = {
  fullName: 'Jordan Taylor',
  dob: '1990-06-15',
  phone: '+1 (555) 010-0199',
  email: 'JORDAN@example.com',
  linkedin: 'https://www.linkedin.com/in/jordan-sample',
};

test('all 17 professions generate complete, geographically valid profiles', () => {
  assert.equal(professions.length, 17);
  for (const profession of professions) {
    const profile = generateLocalProfile({ dob: validPersonal.dob, professionId: profession.id });
    assert.equal(profile.professionId, profession.id);
    assert.equal(profile.title, profession.title);
    assert.ok(profile.summary.length >= 80);
    assert.ok(profile.experience.length >= 2 && profile.experience.length <= 4);
    assert.equal(profile.experience[0].endDate, 'Present');
    assert.ok(profile.experience.every((job) => job.responsibilities.length >= 2 && job.achievement.length > 10));
    assert.ok(profile.skills.core.length >= 4);
    assert.ok(profile.skills.technical.length >= 4);
    assert.ok(profile.certifications.length >= 1);
    assert.ok(locations.some((location) => location.city === profile.location.city && location.state === profile.location.state));
  }
});

test('avoided professions are not selected', () => {
  const avoid = professions.slice(0, 16).map((profession) => profession.id);
  for (let index = 0; index < 10; index += 1) {
    assert.equal(generateLocalProfile({ dob: validPersonal.dob, avoidProfessions: avoid }).professionId, professions[16].id);
  }
});

test('personal input validation accepts a valid US profile and normalizes email', () => {
  const result = personalSchema.parse(validPersonal);
  assert.equal(result.email, 'jordan@example.com');
  assert.equal(result.phone, '+1 (555) 010-0199');
});

test('optional user skills are validated and preserved', () => {
  const skills = { core: ['Leadership'], technical: ['TypeScript', 'SQL'], tools: ['Figma'] };
  const result = personalSchema.parse({ ...validPersonal, skills });
  assert.deepEqual(result.skills, skills);
  assert.deepEqual(personalSchema.parse(validPersonal).skills, { core: [], technical: [], tools: [] });
  assert.equal(personalSchema.safeParse({ ...validPersonal, skills: { core: Array(13).fill('Skill') } }).success, false);
});

test('personal input validation rejects invalid contact details and dates', () => {
  for (const [field, value] of [
    ['email', 'not-an-email'],
    ['phone', '123'],
    ['linkedin', 'https://example.com/in/jordan'],
    ['dob', '2020-01-01'],
    ['fullName', '<script>alert(1)</script>'],
  ]) {
    const result = personalSchema.safeParse({ ...validPersonal, [field]: value });
    assert.equal(result.success, false, `${field} should be rejected`);
  }
});

test('optional LinkedIn can be empty', () => {
  assert.equal(personalSchema.safeParse({ ...validPersonal, linkedin: '' }).success, true);
});
