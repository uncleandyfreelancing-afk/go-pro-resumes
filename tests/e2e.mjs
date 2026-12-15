import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';

mkdirSync('test-results', { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });

await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await page.getByRole('heading', { name: 'Go further with a resume that stands out.' }).waitFor();
assert.equal(await page.locator('.landing-template-grid .template-option').count(), 6);
assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, 'Desktop landing has no horizontal overflow');
await page.screenshot({ path: 'test-results/landing-desktop.png', fullPage: false });
await page.getByRole('link', { name: 'Log in' }).click();
await page.waitForURL('**/login');
await page.getByRole('heading', { name: 'Log in to your account.' }).waitFor();
await page.screenshot({ path: 'test-results/login-desktop.png', fullPage: false });
await page.getByRole('tab', { name: 'Create account' }).click();
await page.getByLabel('Full name').fill('Jordan Taylor');
await page.getByLabel('Email address').fill(`jordan+${Date.now()}@example.com`);
await page.locator('#auth-password').fill('SamplePass123');
await Promise.all([
  page.waitForURL('**/app'),
  page.getByRole('button', { name: 'Create free account' }).click(),
]);
await page.getByRole('button', { name: 'Log out' }).waitFor();
await page.reload({ waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Log out' }).waitFor();
await page.getByRole('heading', { name: 'Create Your Professional Resume in Seconds.' }).waitFor();
assert.equal(await page.locator('.showcase-template-list .template-option').count(), 6);
assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, 'Desktop generator has no horizontal overflow');
await page.screenshot({ path: 'test-results/home-desktop.png', fullPage: false });
await page.screenshot({ path: 'test-results/home-full.png', fullPage: true });

await page.locator('#application-tab').click();
await page.locator('.platform-option').filter({ hasText: 'Outlier' }).click();
await page.locator('.platform-option').filter({ hasText: 'Appen' }).click();
await page.getByLabel('Target job role').selectOption('ai-response-evaluator');
await page.getByLabel('Job description').fill('We need fact-checking, analytical reasoning, and clear written feedback.');
await page.locator('#background-tab').click();
await page.getByRole('button', { name: 'Add education' }).click();
await page.getByLabel('Degree or qualification').fill('B.A. in English');
await page.getByLabel('School or institution').fill('Example State University');
await page.getByRole('button', { name: 'Add project' }).click();
await page.getByLabel('Project name').fill('Search Quality Research Project');
await page.getByLabel('What you did and learned').fill('Compared search results, documented relevance judgments, and checked sources for accuracy.');
await page.getByLabel('Skills used (comma-separated)').fill('Research, Fact-checking, Excel');

await page.locator('#skills-tab').click();
await page.locator('#core-skills').fill('Leadership');
await page.getByRole('button', { name: 'Add core skills' }).click();
await page.locator('#technical-skills').fill('TypeScript, SQL');
await page.getByRole('button', { name: 'Add technical skills' }).click();
await page.locator('#tool-skills').fill('Figma');
await page.getByRole('button', { name: 'Add tools & platforms' }).click();
assert.equal(await page.locator('.skill-chip').count(), 4);
await page.screenshot({ path: 'test-results/skills-tab.png', fullPage: false });
await page.locator('#personal-tab').click();
await page.getByLabel('Full name').fill('Jordan Taylor');
await page.getByLabel('Date of birth').fill('1990-06-15');
await page.getByLabel('Phone number').fill('(555) 010-0199');
await page.getByLabel('Email address').fill('jordan@example.com');
await page.getByLabel('LinkedIn profile').fill('https://www.linkedin.com/in/jordan-sample');
await Promise.all([
  page.waitForResponse((response) => response.url().endsWith('/api/resumes') && response.status() === 201),
  page.getByRole('button', { name: 'Generate Resume' }).click(),
]);
await page.getByRole('heading', { name: 'Your sample is ready.' }).waitFor();
await page.locator('.resume-document').waitFor();
assert.match(await page.locator('.resume-name-row h1').textContent(), /Jordan Taylor/);
assert.match(await page.locator('.resume-contact').textContent(), /\+1 \(555\) 010-0199/);
assert.doesNotMatch(await page.locator('.resume-document').textContent(), /1990-06-15/);
assert.match(await page.locator('.resume-sample-banner').textContent(), /TAILORED DRAFT/);
assert.match(await page.locator('.resume-target').textContent(), /Outlier/);
assert.match(await page.locator('.resume-projects').textContent(), /Search Quality Research Project/);
assert.doesNotMatch(await page.locator('.resume-document').textContent(), /Professional Experience/);
assert.equal(await page.locator('.variant-list button').count(), 2);
assert.match(await page.locator('.resume-user-skills').textContent(), /Leadership/);
assert.match(await page.locator('.resume-user-skills').textContent(), /TypeScript/);
assert.match(await page.locator('.resume-user-skills').textContent(), /SQL/);
assert.match(await page.locator('.resume-user-skills').textContent(), /Figma/);
const originalProfession = await page.locator('.resume-profession').textContent();

for (const template of ['corporate', 'minimalist', 'executive', 'technical', 'creative', 'modern']) {
  await page.getByRole('button', { name: `Use ${template === 'corporate' ? 'Corporate' : template === 'minimalist' ? 'Minimalist' : template === 'executive' ? 'Executive' : template === 'technical' ? 'Technical' : template === 'creative' ? 'Creative' : 'Modern Professional'} template` }).click();
  await page.locator(`.resume-document.resume-${template}`).waitFor();
}

await page.locator('.variant-list button').filter({ hasText: 'Appen' }).click();
assert.match(await page.locator('.resume-target').textContent(), /Appen/);
await Promise.all([
  page.waitForResponse((response) => response.url().includes('/regenerate') && response.status() === 200),
  page.getByRole('button', { name: 'Regenerate Resume' }).click(),
]);
await page.locator('.regenerating-overlay').waitFor({ state: 'detached' });
assert.match(await page.locator('.resume-target').textContent(), /Appen/);
assert.match(await page.locator('.resume-name-row h1').textContent(), /Jordan Taylor/);
assert.match(await page.locator('.resume-contact').textContent(), /jordan@example.com/);
assert.match(await page.locator('.resume-user-skills').textContent(), /Leadership/);
assert.match(await page.locator('.resume-user-skills').textContent(), /TypeScript/);
assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, 'Desktop studio has no horizontal overflow');
await page.screenshot({ path: 'test-results/studio-desktop.png', fullPage: false });

const downloadPromise = page.waitForEvent('download');
await page.getByRole('button', { name: 'Download PDF' }).click();
const download = await downloadPromise;
await download.saveAs('test-results/generated-resume.pdf');
assert.match(download.suggestedFilename(), /appen/);
assert.match(download.suggestedFilename(), /resume\.pdf$/);
await page.getByRole('button', { name: 'Log out' }).click();
await page.getByRole('button', { name: 'Log in' }).waitFor();

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true, isMobile: true, hasTouch: true });
const mobilePage = await mobile.newPage();
mobilePage.on('pageerror', (error) => errors.push(error.message));
await mobilePage.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await mobilePage.getByRole('heading', { name: 'Go further with a resume that stands out.' }).waitFor();
assert.equal(await mobilePage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, 'Mobile landing has no horizontal overflow');
await mobilePage.screenshot({ path: 'test-results/landing-mobile.png', fullPage: false });
await mobilePage.goto('http://127.0.0.1:5173/login', { waitUntil: 'networkidle' });
await mobilePage.getByRole('heading', { name: 'Log in to your account.' }).waitFor();
assert.equal(await mobilePage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, 'Mobile login has no horizontal overflow');
await mobilePage.screenshot({ path: 'test-results/login-mobile.png', fullPage: false });
await mobilePage.goto('http://127.0.0.1:5173/app', { waitUntil: 'networkidle' });
await mobilePage.getByRole('heading', { name: 'Create Your Professional Resume in Seconds.' }).waitFor();
assert.equal(await mobilePage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, 'Mobile generator has no horizontal overflow');
await mobilePage.screenshot({ path: 'test-results/home-mobile.png', fullPage: false });
await mobilePage.locator('#application-tab').click();
await mobilePage.locator('.platform-option').filter({ hasText: 'Outlier' }).click();
await mobilePage.locator('#personal-tab').click();
await mobilePage.getByLabel('Full name').fill('Jordan Taylor');
await mobilePage.getByLabel('Date of birth').fill('1990-06-15');
await mobilePage.getByLabel('Phone number').fill('(555) 010-0199');
await mobilePage.getByLabel('Email address').fill('jordan@example.com');
await mobilePage.getByRole('button', { name: 'Generate Resume' }).click();
await mobilePage.getByRole('heading', { name: 'Your sample is ready.' }).waitFor();
await mobilePage.locator('.resume-document').waitFor();
assert.equal(await mobilePage.evaluate(() => window.scrollY), 0, 'Mobile generation returns to the workspace header');
assert.equal(await mobilePage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, 'Mobile studio has no horizontal overflow');
await mobilePage.screenshot({ path: 'test-results/studio-mobile.png', fullPage: false });

assert.deepEqual(errors, [], `Browser console should have no errors: ${errors.join('\n')}`);
console.log('E2E passed: desktop, mobile, all templates, regeneration, validation labels, and PDF download.');
console.log(`Original profession: ${originalProfession}; regenerated profession: ${await page.locator('.resume-profession').textContent()}`);
await browser.close();
