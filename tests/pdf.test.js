import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument as PdfLibDocument } from 'pdf-lib';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import path from 'node:path';
import { createResumePdf, templateNames } from '../server/pdf.js';
import { generateLocalProfile } from '../server/generator.js';
import { experiencedPersonal, makeTarget, validPersonal } from './fixtures.js';

const target = makeTarget();

async function inspectPdf(buffer) {
  const task = getDocument({
    data: new Uint8Array(buffer),
    disableWorker: true,
    standardFontDataUrl: `${path.resolve('node_modules/pdfjs-dist/standard_fonts/')}${path.sep}`,
  });
  const pdf = await task.promise;
  const pages = [];
  for (let number = 1; number <= pdf.numPages; number += 1) {
    const page = await pdf.getPage(number);
    const content = await page.getTextContent();
    pages.push({ text: content.items.map((item) => item.str).join(' '), items: content.items });
  }
  await task.destroy();
  return pages;
}

test('all six templates produce valid US Letter PDFs with tailored labels and real background', async () => {
  const profile = generateLocalProfile({ personal: experiencedPersonal, target });
  for (const template of Object.keys(templateNames)) {
    const buffer = await createResumePdf({ personal: experiencedPersonal, profile, template });
    assert.equal(buffer.subarray(0, 5).toString(), '%PDF-');
    const pdf = await PdfLibDocument.load(buffer);
    for (const page of pdf.getPages()) {
      assert.equal(page.getWidth(), 612);
      assert.equal(page.getHeight(), 792);
    }
    const pages = await inspectPdf(buffer);
    const allText = pages.map((page) => page.text).join(' ');
    assert.match(allText, /Jordan Taylor/);
    assert.match(allText, /TAILORED DRAFT/);
    assert.match(allText, /Target opportunity: Outlier/);
    assert.match(allText, /PROFESSIONAL\s+EXPERIENCE/i);
    assert.match(allText, /EDUCATION/i);
    assert.match(allText, /CERTIFICATIONS/i);
    assert.match(allText, /Northstar Content Services/);
    assert.doesNotMatch(allText, /1990-06-15/);
    for (const page of pages) {
      for (const item of page.items) {
        if (!item.str.trim()) continue;
        const x = item.transform[4];
        const y = item.transform[5];
        assert.ok(x >= -1 && x + item.width <= 613, `${template}: text stays within page width (${item.str})`);
        assert.ok(y >= -1 && y <= 793, `${template}: text stays within page height (${item.str})`);
      }
    }
  }
});

test('automatic background PDFs include generated sections without the word sample', async () => {
  const profile = generateLocalProfile({ personal: validPersonal, target });
  const buffer = await createResumePdf({ personal: validPersonal, profile, template: 'modern' });
  const pages = await inspectPdf(buffer);
  const text = pages.map((page) => page.text).join(' ');
  assert.doesNotMatch(text, /FICTIONAL BACKGROUND —/);
  assert.match(text, /Fictional background and competencies generated for illustration/);
  assert.match(text, /PROFESSIONAL\s+EXPERIENCE/i);
  assert.match(text, /CERTIFICATIONS/i);
  assert.match(text, /PROJECTS/i);
  assert.match(text, /Practice Project/);
  assert.match(text, /Fictional AI Response Evaluator/);
  assert.doesNotMatch(text, /FICTIONAL SAMPLE|Sample AI/i);
});

test('young entry-level profiles omit work history while retaining generated education and projects', async () => {
  const youngPersonal = { ...validPersonal, dob: '2010-06-15' };
  const profile = generateLocalProfile({ personal: youngPersonal, target });
  const buffer = await createResumePdf({ personal: youngPersonal, profile, template: 'modern' });
  const pages = await inspectPdf(buffer);
  const text = pages.map((page) => page.text).join(' ');
  assert.equal(profile.experience.length, 0);
  assert.doesNotMatch(text, /PROFESSIONAL\s+EXPERIENCE/i);
  assert.match(text, /Entry-level fictional AI Response Evaluator/);
  assert.match(text, /PROJECTS/i);
});

test('user-provided skills are included and clearly labeled in the PDF', async () => {
  const profile = generateLocalProfile({ personal: experiencedPersonal, target });
  const buffer = await createResumePdf({ personal: experiencedPersonal, profile, template: 'modern' });
  const pages = await inspectPdf(buffer);
  const text = pages.map((page) => page.text).join(' ');
  assert.match(text, /USER-PROVIDED SKILLS/i);
  assert.match(text, /Writing/);
  assert.match(text, /Excel/);
  assert.match(text, /User-provided background only/);
});

test('long user-provided backgrounds paginate with continuation labels and page numbers', async () => {
  const jobs = Array.from({ length: 4 }, (_, index) => ({
    company: `Provided Employer ${index + 1}`,
    position: 'Content Reviewer',
    startDate: 'Jan 2020',
    endDate: 'Dec 2021',
    location: 'Remote',
    responsibilities: ['Reviewed online content for accuracy and relevance', 'Documented guideline decisions and escalated unclear cases', 'Checked written feedback for clarity and consistency'],
    achievements: ['Maintained consistent quality across assigned reviews'],
  }));
  const personal = { ...experiencedPersonal, background: { ...experiencedPersonal.background, experience: jobs } };
  const profile = generateLocalProfile({ personal, target });
  const buffer = await createResumePdf({ personal, profile, template: 'executive' });
  const pages = await inspectPdf(buffer);
  assert.ok(pages.length >= 2, `Expected multiple pages, received ${pages.length}`);
  pages.forEach((page, index) => {
    assert.match(page.text, new RegExp(`${index + 1} / ${pages.length}`));
    assert.match(page.text, /platform targeting does not imply/);
  });
});
