import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument as PdfLibDocument } from 'pdf-lib';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import path from 'node:path';
import { createResumePdf, templateNames } from '../server/pdf.js';
import { generateLocalProfile } from '../server/generator.js';

const personal = {
  fullName: 'Jordan Taylor',
  dob: '1980-04-10',
  phone: '+15550100199',
  email: 'jordan@example.com',
  linkedin: 'https://www.linkedin.com/in/jordan-sample',
};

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
    pages.push({
      text: content.items.map((item) => item.str).join(' '),
      items: content.items,
      viewport: page.getViewport({ scale: 1 }),
    });
  }
  await task.destroy();
  return pages;
}

test('all six templates produce valid US Letter PDFs with labeled fictional text', async () => {
  const profile = generateLocalProfile({ dob: personal.dob, professionId: 'software-engineer' });
  for (const template of Object.keys(templateNames)) {
    const buffer = await createResumePdf({ personal, profile, template });
    assert.equal(buffer.subarray(0, 5).toString(), '%PDF-');
    const pdf = await PdfLibDocument.load(buffer);
    assert.ok(pdf.getPageCount() >= 1, `${template} should have pages`);
    for (const page of pdf.getPages()) {
      assert.equal(page.getWidth(), 612);
      assert.equal(page.getHeight(), 792);
    }
    const pages = await inspectPdf(buffer);
    const allText = pages.map((page) => page.text).join(' ');
    assert.match(allText, /Jordan Taylor/);
    assert.match(allText, /PROFESSIONAL\s+EXPERIENCE/i);
    assert.match(allText, /EDUCATION/i);
    assert.match(allText, /CERTIFICATIONS/i);
    assert.doesNotMatch(allText, /1980-04-10/);
    for (const page of pages) {
      assert.match(page.text, /FICTIONAL SAMPLE/);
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

test('user-provided skills are included and clearly labeled in the PDF', async () => {
  const profile = generateLocalProfile({ dob: personal.dob, professionId: 'software-engineer' });
  const buffer = await createResumePdf({
    personal: { ...personal, skills: { core: ['Public speaking'], technical: ['TypeScript'], tools: ['Figma'] } },
    profile,
    template: 'modern',
  });
  const pages = await inspectPdf(buffer);
  const text = pages.map((page) => page.text).join(' ');
  assert.match(text, /USER-PROVIDED SKILLS/i);
  assert.match(text, /Public speaking/);
  assert.match(text, /TypeScript/);
  assert.match(text, /Figma/);
  assert.match(text, /User-provided details are labeled/);
});

test('long profiles paginate and repeat continuation labels and page numbers', async () => {
  const profile = generateLocalProfile({ dob: personal.dob, professionId: 'project-manager' });
  while (profile.experience.length < 4) {
    profile.experience.push({ ...profile.experience[profile.experience.length - 1], company: `Fictional Company ${profile.experience.length + 1}`, startDate: 'Jan 2010', endDate: 'Dec 2012' });
  }
  const buffer = await createResumePdf({ personal, profile, template: 'executive' });
  const pages = await inspectPdf(buffer);
  assert.ok(pages.length >= 2, `Expected multiple pages, received ${pages.length}`);
  pages.forEach((page, index) => {
    assert.match(page.text, new RegExp(`${index + 1} / ${pages.length}`));
    assert.match(page.text, /generated and unverified/);
  });
});
