import { createCanvas } from '@napi-rs/canvas';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const data = new Uint8Array(readFileSync('test-results/generated-resume.pdf'));
const task = getDocument({
  data,
  disableWorker: true,
  standardFontDataUrl: `${path.resolve('node_modules/pdfjs-dist/standard_fonts/')}${path.sep}`,
});
const pdf = await task.promise;
for (let number = 1; number <= pdf.numPages; number += 1) {
  const page = await pdf.getPage(number);
  const viewport = page.getViewport({ scale: 1.5 });
  const canvas = createCanvas(viewport.width, viewport.height);
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: context, viewport }).promise;
  writeFileSync(`test-results/pdf-page-${number}.png`, canvas.toBuffer('image/png'));
}
console.log(`Rendered ${pdf.numPages} PDF pages for visual inspection.`);
await task.destroy();
