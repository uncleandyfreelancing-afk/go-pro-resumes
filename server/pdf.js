import PDFDocument from 'pdfkit';
import { getPlatform, getRole } from './data/platforms.js';

export const templateNames = {
  modern: 'Modern Professional',
  corporate: 'Corporate',
  minimalist: 'Minimalist',
  executive: 'Executive',
  technical: 'Technical',
  creative: 'Creative',
};

const styles = {
  modern: { accent: '#5b54e8', ink: '#17213a', muted: '#5f687a', name: 'Helvetica-Bold', body: 'Helvetica', section: 'Helvetica-Bold', size: 9.4 },
  corporate: { accent: '#174a7c', ink: '#172b3d', muted: '#5b6670', name: 'Helvetica-Bold', body: 'Helvetica', section: 'Helvetica-Bold', size: 9.4 },
  minimalist: { accent: '#343434', ink: '#202020', muted: '#6d6d6d', name: 'Helvetica', body: 'Helvetica', section: 'Helvetica-Bold', size: 9.5 },
  executive: { accent: '#8b6b3d', ink: '#202b38', muted: '#62666c', name: 'Times-Bold', body: 'Times-Roman', section: 'Times-Bold', size: 10.2 },
  technical: { accent: '#087f8c', ink: '#18333a', muted: '#5d6d72', name: 'Helvetica-Bold', body: 'Helvetica', section: 'Courier-Bold', size: 9.2 },
  creative: { accent: '#7b4ab5', ink: '#2e2338', muted: '#6f6575', name: 'Helvetica-Bold', body: 'Helvetica', section: 'Helvetica-Bold', size: 9.4 },
};

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 48;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const BOTTOM = 62;

export function createResumePdf({ personal, profile, template = 'modern' }) {
  return new Promise((resolve, reject) => {
    const style = styles[template] || styles.modern;
    const generatedBackground = Boolean(profile.generatedBackground);
    const doc = new PDFDocument({
      size: 'LETTER',
      margin: 0,
      bufferPages: true,
      autoFirstPage: true,
      info: {
        Title: `${personal.fullName} — ${personal.target ? getRole(personal.target.role, personal.target.customRole).label : 'Remote Work'} Resume Draft`,
        Author: 'Go Pro Resumes',
        Subject: generatedBackground ? 'Fictional resume illustration with generated background' : 'Platform-tailored resume draft using user-provided background',
        Keywords: 'remote work, platform-tailored resume, user-provided background',
        Creator: 'Go Pro Resumes',
      },
    });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const linkedin = personal.linkedin ? personal.linkedin.replace(/^https?:\/\/(www\.)?/, '') : '';
    const contact = [personal.phone, personal.email, linkedin].filter(Boolean).join('  •  ');
    const userSkills = { core: [], technical: [], tools: [], ...personal.skills };
    const hasUserSkills = Object.values(userSkills).some((list) => list.length > 0);
    const projects = profile.projects || [];
    const target = personal.target;
    const platform = target ? getPlatform(target.platform) : null;
    const role = target ? getRole(target.role, target.customRole) : null;
    const locationLabel = typeof profile.location === 'string' ? profile.location : profile.location ? `${profile.location.city}, ${profile.location.state}` : '';

    function sampleNotice(continuation = false) {
      if (generatedBackground) {
        doc.y = 32;
        return;
      }
      doc.roundedRect(MARGIN, 25, CONTENT_WIDTH, 22, 4).fill('#fff3d6');
      doc.fillColor('#775414').font('Helvetica-Bold').fontSize(7.4).text(
        continuation
          ? generatedBackground
            ? 'FICTIONAL BACKGROUND — GENERATED CONTENT IS NOT VERIFIED.'
            : 'TAILORED DRAFT — REVIEW GENERATED WORDING BEFORE USE.'
          : generatedBackground
            ? 'FICTIONAL BACKGROUND — Employment, education & credentials are generated examples.'
            : 'TAILORED DRAFT — Platform targeting is not employment history; review before use.',
        MARGIN + 9,
        32,
        { width: CONTENT_WIDTH - 18, align: 'center', lineBreak: false },
      );
      doc.y = 61;
    }

    function continuationPage() {
      doc.addPage({ size: 'LETTER', margin: 0 });
      sampleNotice(true);
      doc.fillColor(style.ink).font(style.name).fontSize(13).text(personal.fullName, MARGIN, doc.y, { width: CONTENT_WIDTH });
      doc.fillColor(style.muted).font(style.body).fontSize(8).text(`${profile.title}  •  Platform-tailored resume draft`, MARGIN, doc.y + 2, { width: CONTENT_WIDTH });
      doc.moveTo(MARGIN, doc.y + 7).lineTo(PAGE_WIDTH - MARGIN, doc.y + 7).lineWidth(0.7).strokeColor(style.accent).stroke();
      doc.y += 20;
    }

    function ensureSpace(height) {
      if (doc.y + height > PAGE_HEIGHT - BOTTOM) continuationPage();
    }

    function paragraph(text, options = {}) {
      const settings = {
        width: CONTENT_WIDTH,
        lineGap: options.lineGap ?? 2.4,
        ...options,
      };
      delete settings.font;
      delete settings.color;
      delete settings.size;
      doc.font(options.font || style.body).fontSize(options.size || style.size);
      const height = doc.heightOfString(text, settings);
      ensureSpace(height + (options.gapAfter || 0));
      doc.fillColor(options.color || style.ink).text(text, MARGIN, doc.y, settings);
      doc.y += options.gapAfter || 0;
    }

    function section(title) {
      ensureSpace(54);
      doc.y += 7;
      const y = doc.y;
      if (template === 'creative') {
        doc.roundedRect(MARGIN, y + 1, 7, 7, 1.5).fill(style.accent);
        doc.fillColor(style.ink).font(style.section).fontSize(10.5).text(title.toUpperCase(), MARGIN + 14, y, { width: CONTENT_WIDTH - 14 });
      } else {
        doc.fillColor(template === 'minimalist' ? style.ink : style.accent).font(style.section).fontSize(template === 'executive' ? 11 : 9.5).text(title.toUpperCase(), MARGIN, y, { width: CONTENT_WIDTH });
      }
      doc.y = y + 16;
      doc.moveTo(MARGIN, doc.y).lineTo(PAGE_WIDTH - MARGIN, doc.y).lineWidth(template === 'corporate' ? 1.2 : 0.55).strokeColor(template === 'minimalist' ? '#c8c8c8' : style.accent).stroke();
      doc.y += 9;
    }

    function bullet(text, { achievement = false } = {}) {
      const value = achievement ? `Key achievement: ${text}` : text;
      doc.font(style.body).fontSize(style.size);
      const height = doc.heightOfString(value, { width: CONTENT_WIDTH - 15, lineGap: 1.8 });
      ensureSpace(height + 3);
      const y = doc.y;
      doc.circle(MARGIN + 3, y + 4.4, achievement ? 2 : 1.45).fill(achievement ? style.accent : style.muted);
      doc.fillColor(achievement ? style.ink : '#353c48').font(style.body).fontSize(style.size).text(value, MARGIN + 15, y, { width: CONTENT_WIDTH - 15, lineGap: 1.8 });
      doc.y = y + height + 3.5;
    }

    function roleHeader(job) {
      doc.font('Helvetica-Bold').fontSize(10.6);
      const titleHeight = doc.heightOfString(job.position, { width: CONTENT_WIDTH - 120 });
      ensureSpace(titleHeight + 62);
      const y = doc.y;
      doc.fillColor(style.ink).font('Helvetica-Bold').fontSize(10.6).text(job.position, MARGIN, y, { width: CONTENT_WIDTH - 120 });
      const period = [job.startDate, job.endDate].filter(Boolean).join(' — ');
      if (period) doc.fillColor(style.muted).font('Helvetica').fontSize(8.6).text(period, PAGE_WIDTH - MARGIN - 116, y + 1, { width: 116, align: 'right' });
      doc.y = y + Math.max(titleHeight, 13) + 1;
      doc.fillColor(style.accent).font('Helvetica-Bold').fontSize(9.5).text(job.company, MARGIN, doc.y, { width: CONTENT_WIDTH - 120 });
      const companyBottom = doc.y;
      if (job.location) doc.fillColor(style.muted).font('Helvetica').fontSize(8.4).text(job.location, PAGE_WIDTH - MARGIN - 116, companyBottom - 11, { width: 116, align: 'right' });
      doc.y = companyBottom + 4;
    }

    function skillRow(label, values) {
      doc.font(style.body).fontSize(style.size);
      const height = doc.heightOfString(values.join('  •  '), { width: CONTENT_WIDTH - 92, lineGap: 2 });
      ensureSpace(height + 7);
      const y = doc.y;
      doc.fillColor(style.ink).font('Helvetica-Bold').fontSize(8.8).text(label, MARGIN, y, { width: 84 });
      doc.fillColor('#414957').font(style.body).fontSize(style.size).text(values.join('  •  '), MARGIN + 92, y, { width: CONTENT_WIDTH - 92, lineGap: 2 });
      doc.y = y + height + 6;
    }

    // First-page identity and contact details. Date of birth is intentionally excluded.
    sampleNotice();
    if (template === 'corporate') {
      doc.rect(0, 0, PAGE_WIDTH, 8).fill(style.accent);
    }
    if (template === 'modern' || template === 'creative') {
      doc.roundedRect(MARGIN, doc.y + 1, 5, 57, 2).fill(style.accent);
    }
    const identityX = template === 'modern' || template === 'creative' ? MARGIN + 17 : MARGIN;
    const identityWidth = CONTENT_WIDTH - (identityX - MARGIN);
    doc.fillColor(style.ink).font(style.name).fontSize(template === 'executive' ? 28 : 26).text(personal.fullName, identityX, doc.y, { width: identityWidth, lineGap: 0 });
    doc.y += 3;
    doc.fillColor(style.accent).font(template === 'executive' ? 'Times-Bold' : 'Helvetica-Bold').fontSize(12).text(profile.title, identityX, doc.y, { width: identityWidth, characterSpacing: template === 'corporate' ? 0.5 : 0 });
    doc.y += 3;
    if (target) {
      doc.fillColor(style.muted).font('Helvetica-Bold').fontSize(8.6).text(`Target opportunity: ${platform.label}  •  ${role.label}`, identityX, doc.y, { width: identityWidth });
      doc.y += 2;
    }
    doc.fillColor(style.muted).font(style.body).fontSize(8.8).text(contact, identityX, doc.y, { width: identityWidth, lineGap: 2 });
    doc.y += 1;
    if (locationLabel) {
      doc.fillColor(style.muted).font(style.body).fontSize(8.8).text(`Location: ${locationLabel}`, identityX, doc.y, { width: identityWidth });
      doc.y += 1;
    }
    doc.y += 4;
    doc.moveTo(MARGIN, doc.y).lineTo(PAGE_WIDTH - MARGIN, doc.y).lineWidth(template === 'minimalist' ? 0.5 : 1).strokeColor(style.accent).stroke();

    section('Professional Summary');
    paragraph(profile.summary, { color: '#3d4552', lineGap: template === 'executive' ? 2.8 : 2.4 });

    if (profile.achievements.length) {
      section('Career Highlights');
      profile.achievements.forEach((item) => bullet(item));
    }

    if (profile.experience.length) {
      section('Professional Experience');
      profile.experience.forEach((job, index) => {
        roleHeader(job);
        job.responsibilities.forEach((item) => bullet(item));
        const jobAchievements = job.achievements || (job.achievement ? [job.achievement] : []);
        jobAchievements.forEach((item) => bullet(item, { achievement: true }));
        if (index < profile.experience.length - 1) doc.y += 7;
      });
    }

    if (profile.education) {
      section('Education');
      doc.font('Helvetica-Bold').fontSize(10.2);
      const degreeHeight = doc.heightOfString(profile.education.degree, { width: CONTENT_WIDTH - 90 });
      ensureSpace(degreeHeight + 58);
      const educationY = doc.y;
      doc.fillColor(style.ink).text(profile.education.degree, MARGIN, doc.y, { width: CONTENT_WIDTH - 90 });
      if (profile.education.graduationYear) doc.fillColor(style.muted).font('Helvetica').fontSize(8.7).text(String(profile.education.graduationYear), PAGE_WIDTH - MARGIN - 80, educationY + 1, { width: 80, align: 'right' });
      doc.y = educationY + Math.max(degreeHeight, 13) + 1;
      paragraph(`${profile.education.university}${profile.education.location ? `  •  ${profile.education.location}` : ''}`, { size: style.size, color: style.accent, font: 'Helvetica-Bold', gapAfter: 3 });
      profile.education.highlights.forEach((item) => bullet(item));
    }

    if (projects.length) {
      section('Projects');
      projects.forEach((project) => {
        doc.font('Helvetica-Bold').fontSize(10);
        const height = doc.heightOfString(project.name, { width: CONTENT_WIDTH });
        ensureSpace(height + 45);
        doc.fillColor(style.ink).text(project.name, MARGIN, doc.y, { width: CONTENT_WIDTH });
        doc.y += 2;
        paragraph(project.description, { size: style.size, color: '#414957', gapAfter: 3 });
        if (project.skills.length) paragraph(`Skills: ${project.skills.join('  •  ')}`, { size: 8.6, color: style.muted, gapAfter: 7 });
      });
    }

    if (hasUserSkills) {
      section('User-Provided Skills');
      if (userSkills.core.length) skillRow('Core skills', userSkills.core);
      if (userSkills.technical.length) skillRow('Technical', userSkills.technical);
      if (userSkills.tools.length) skillRow('Tools', userSkills.tools);
    }

    if (Object.values(profile.skills).some((list) => list.length)) {
      section('Role-Relevant Competencies');
      if (profile.skills.core.length) skillRow('Core skills', profile.skills.core);
      if (profile.skills.technical.length) skillRow('Technical', profile.skills.technical);
      if (profile.skills.tools.length) skillRow('Tools', profile.skills.tools);
    }

    if (profile.certifications.length) {
      section('Certifications');
      profile.certifications.forEach((certification) => {
        doc.font('Helvetica-Bold').fontSize(9.6);
        const height = doc.heightOfString(certification.name, { width: CONTENT_WIDTH - 60 });
        ensureSpace(height + 25);
        const y = doc.y;
        doc.fillColor(style.ink).text(certification.name, MARGIN, y, { width: CONTENT_WIDTH - 60 });
        if (certification.year) doc.fillColor(style.muted).font('Helvetica').fontSize(8.5).text(String(certification.year), PAGE_WIDTH - MARGIN - 50, y, { width: 50, align: 'right' });
        doc.y = y + height + 1;
        paragraph(certification.issuer, { size: 8.6, color: style.muted, gapAfter: 6 });
      });
    }

    const range = doc.bufferedPageRange();
    for (let index = range.start; index < range.start + range.count; index += 1) {
      doc.switchToPage(index);
      doc.moveTo(MARGIN, 750).lineTo(PAGE_WIDTH - MARGIN, 750).lineWidth(0.45).strokeColor('#d9dce3').stroke();
      doc.fillColor('#737986').font('Helvetica').fontSize(7.2).text(
        generatedBackground
          ? 'Fictional background and competencies generated for illustration; contact details came from the form.'
          : 'Tailored draft. User-provided background only; platform targeting does not imply employment or qualifications.',
        MARGIN,
        758,
        { width: CONTENT_WIDTH - 70, lineBreak: false },
      );
      doc.fillColor(style.muted).font('Helvetica-Bold').fontSize(7.2).text(
        `${index + 1} / ${range.count}`,
        PAGE_WIDTH - MARGIN - 60,
        758,
        { width: 60, align: 'right', lineBreak: false },
      );
    }

    doc.end();
  });
}
