import { z } from 'zod';
import { getPlatform, getRole, PLATFORM_IDS, ROLE_IDS } from './data/platforms.js';
import { US_SCHOOLS } from './data/us-schools.js';

export const TEMPLATES = ['modern', 'corporate', 'minimalist', 'executive', 'technical', 'creative'];

const optionalText = (max) => z.string().trim().max(max).optional().default('');
const requiredText = (max, message) => z.string().trim().min(2, message).max(max);
const stringList = (maxItems, maxLength = 400) => z.array(z.string().trim().min(1).max(maxLength)).max(maxItems).default([]);
const platformSchema = z.enum(PLATFORM_IDS);
const roleSchema = z.enum(ROLE_IDS);

const skillListSchema = z.array(z.string().trim().min(1, 'Skill names cannot be empty.').max(50, 'Skills must be 50 characters or fewer.')).max(12, 'Add no more than 12 skills per category.').default([]);
export const userSkillsSchema = z.object({
  core: skillListSchema,
  technical: skillListSchema,
  tools: skillListSchema,
}).default({ core: [], technical: [], tools: [] });

const experienceSchema = z.object({
  company: requiredText(100, 'Enter the employer or client name.'),
  position: requiredText(100, 'Enter the position held.'),
  startDate: optionalText(30),
  endDate: optionalText(30),
  location: optionalText(100),
  responsibilities: stringList(6),
  achievements: stringList(4, 300),
});

const educationSchema = z.object({
  degree: requiredText(120, 'Enter the degree or qualification.'),
  university: requiredText(120, 'Enter the school or institution.'),
  location: optionalText(100),
  graduationYear: optionalText(20),
  highlights: stringList(3, 250),
}).nullable();

const certificationSchema = z.object({
  name: requiredText(140, 'Enter the certification name.'),
  issuer: requiredText(120, 'Enter the certification issuer.'),
  year: optionalText(20),
});

const projectSchema = z.object({
  name: requiredText(120, 'Enter the project name.'),
  description: z.string().trim().min(10, 'Describe the project in at least 10 characters.').max(800),
  skills: skillListSchema,
});

export const backgroundSchema = z.object({
  hasExperience: z.boolean().default(false),
  experience: z.array(experienceSchema).max(4).default([]),
  education: educationSchema.default(null),
  certifications: z.array(certificationSchema).max(4).default([]),
  projects: z.array(projectSchema).max(3).default([]),
}).default({ hasExperience: false, experience: [], education: null, certifications: [], projects: [] });

const targetSchema = z.object({
  platform: platformSchema,
  role: roleSchema,
  customRole: optionalText(80),
  jobDescription: z.string().trim().max(10000).optional().default(''),
});

export const personalSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(80, 'Name must be 80 characters or fewer.').regex(/^[\p{L}\p{M} .,'-]+$/u, 'Use letters, spaces, and standard name punctuation only.'),
  dob: z.string().date('Enter a valid date of birth.').refine((value) => {
    const age = calculateAge(value);
    return age >= 16 && age <= 100;
  }, 'Enter a date of birth for someone between 16 and 100 years old.'),
  phone: z.string().trim().min(7, 'Enter the phone number to display on your resume.').max(30).refine((value) => {
    const digits = value.replace(/\D/g, '');
    return /^[+\d\s().-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
  }, 'Enter a valid contact number to display on your resume.'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(160),
  linkedin: z.string().trim().max(300).optional().default('').refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value.startsWith('http') ? value : `https://${value}`);
      return url.protocol === 'https:' && /(^|\.)linkedin\.com$/i.test(url.hostname) && /^\/(in|pub|company)\//i.test(url.pathname);
    } catch {
      return false;
    }
  }, 'Enter a valid LinkedIn profile URL, such as https://www.linkedin.com/in/yourname.'),
  location: optionalText(120),
  skills: userSkillsSchema,
  platforms: z.array(platformSchema).max(PLATFORM_IDS.length).default([]),
  role: roleSchema.default('ai-trainer'),
  customRole: optionalText(80),
  jobDescription: z.string().trim().max(10000).optional().default(''),
  background: backgroundSchema,
  generationSeed: z.number().int().min(0).default(0),
  target: targetSchema.optional(),
});

export const generationInputSchema = personalSchema.extend({
  platforms: z.array(platformSchema).min(1, 'Select at least one remote work platform.').max(PLATFORM_IDS.length),
  role: roleSchema,
}).superRefine((value, context) => {
  if (value.role === 'other' && value.customRole.trim().length < 2) {
    context.addIssue({ code: 'custom', path: ['customRole'], message: 'Enter the remote role you are targeting.' });
  }
  if (value.background.hasExperience && value.background.experience.length === 0) {
    context.addIssue({ code: 'custom', path: ['background'], message: 'Add at least one work entry or switch to no previous experience.' });
  }
});

export const profileSchema = z.object({
  professionId: z.string().min(2).max(80),
  title: z.string().min(2).max(100),
  summary: z.string().min(50).max(900),
  location: z.string().nullable(),
  experience: z.array(experienceSchema).max(4),
  education: educationSchema,
  skills: z.object({
    core: skillListSchema,
    technical: skillListSchema,
    tools: skillListSchema,
  }),
  certifications: z.array(certificationSchema).max(4),
  projects: z.array(projectSchema).max(3),
  generatedBackground: z.boolean().default(false),
  achievements: stringList(4, 300),
});

export function calculateAge(dob) {
  const birth = new Date(`${dob}T00:00:00Z`);
  if (Number.isNaN(birth.getTime())) return -1;
  const now = new Date();
  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  const monthDelta = now.getUTCMonth() - birth.getUTCMonth();
  if (monthDelta < 0 || (monthDelta === 0 && now.getUTCDate() < birth.getUTCDate())) age -= 1;
  return age;
}

const skillDefinitions = [
  { keyword: 'writing', label: 'Written communication', category: 'core' },
  { keyword: 'editing', label: 'Editing and proofreading', category: 'core' },
  { keyword: 'research', label: 'Online research', category: 'core' },
  { keyword: 'fact-check', label: 'Fact-checking', category: 'core' },
  { keyword: 'annotation', label: 'Data annotation', category: 'core' },
  { keyword: 'transcription', label: 'Transcription', category: 'core' },
  { keyword: 'moderation', label: 'Content moderation', category: 'core' },
  { keyword: 'project management', label: 'Project management', category: 'core' },
  { keyword: 'customer', label: 'Customer communication', category: 'core' },
  { keyword: 'excel', label: 'Microsoft Excel', category: 'technical' },
  { keyword: 'sql', label: 'SQL', category: 'technical' },
  { keyword: 'python', label: 'Python', category: 'technical' },
  { keyword: 'react', label: 'React', category: 'technical' },
  { keyword: 'figma', label: 'Figma', category: 'tools' },
  { keyword: 'salesforce', label: 'Salesforce', category: 'tools' },
];

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}

function evidenceText(background) {
  return [
    ...background.experience.flatMap((job) => [...job.responsibilities, ...job.achievements]),
    ...background.projects.flatMap((project) => [project.description]),
    ...(background.education?.highlights || []),
  ].join(' ').toLowerCase();
}

export function getEvidenceSkills(personal, target = personal.target) {
  target = target || { platform: 'other', role: 'ai-trainer', customRole: '', jobDescription: '' };
  const background = personal.background || { hasExperience: false, experience: [], education: null, certifications: [], projects: [] };
  const userSkills = { core: [], technical: [], tools: [], ...personal.skills };
  const platform = getPlatform(target.platform);
  const role = getRole(target.role, target.customRole);
  const focus = [...role.focus, ...platform.focus, target.jobDescription].join(' ').toLowerCase();
  const evidence = evidenceText(background);
  const skills = {
    core: [...userSkills.core],
    technical: [...userSkills.technical, ...background.projects.flatMap((project) => project.skills)],
    tools: [...userSkills.tools],
  };

  for (const definition of skillDefinitions) {
    if (evidence.includes(definition.keyword)) skills[definition.category].push(definition.label);
  }
  for (const category of Object.keys(skills)) {
    skills[category] = unique(skills[category])
      .sort((a, b) => Number(focus.includes(b.toLowerCase())) - Number(focus.includes(a.toLowerCase())))
      .slice(0, 8);
  }
  return skills;
}

function listSkills(skills) {
  const values = unique([...skills.core, ...skills.technical, ...skills.tools]);
  if (!values.length) return '';
  if (values.length === 1) return values[0];
  return `${values.slice(0, 3).join(', ')}${values.length > 3 ? `, and ${values[3]}` : ''}`;
}

function hasProvidedBackground(background) {
  return Boolean(background && (background.hasExperience || background.education || background.certifications.length || background.projects.length));
}

const employers = [
  'Northstar Digital Services', 'Brightfield Content Labs', 'Cedarline Research Group', 'Willow Data Collective',
  'Clearpath Remote Solutions', 'Juniper Online Services', 'Bluebird Review Partners', 'Copperleaf Digital Works',
  'Meridian Data Operations', 'Harborview Research Partners', 'Silveroak Content Systems', 'Alder Creek Analytics',
  'Redwood Language Studio', 'Pebblebrook Digital', 'Crestline Evaluation Group', 'Maplewood Information Services',
  'Bayside Knowledge Works', 'Stonegate Media Review', 'Riverbend Digital Ops', 'Oakridge Research Desk',
  'Sunridge Content Partners', 'Meadowlark Data Studio', 'Pinecrest Remote Teams', 'Foxglove Editorial Services',
  'Ironwood Quality Systems', 'Larkspur Research Collective', 'Westbrook Language Labs', 'Fernwood Digital Review',
  'Beacon Hill Data Group', 'Brookside Content Ops', 'Kestrel Information Partners', 'Alderbrook Digital Studio',
  'Granite Peak Analytics', 'Dovetail Research Labs', 'Windmere Editorial Group', 'Halcyon Data Services',
  'Thornbury Media Review', 'Elkgrove Digital Collective', 'Fairmont Language Works', 'Ashfield Quality Partners',
  'Rowanbrook AI Solutions', 'Vantage Point Reviews', 'Lindenwood Content Studio', 'Brambleberry Data Labs',
  'Copperline Research Services', 'Highmark Annotation Group', 'Stonebridge Editorial Partners', 'Wavecrest Digital Ops',
  'Juniper Ridge Research', 'Amberline Content Systems', 'Northgate Evaluation Labs', 'Sablewood Data Collective',
];

const workLocations = ['Remote (US-based team)', 'Remote (Global team)', 'Hybrid — Dallas, TX', 'Hybrid — Atlanta, GA', 'On-site — Phoenix, AZ', 'Hybrid — Columbus, OH', 'Remote (Contract)'];

const certIssuers = [
  'Applied Digital Learning Institute',
  'Open Data & AI Standards Academy',
  'Global Remote Work Consortium',
  'National Institute for Digital Literacy',
  'Center for Applied Information Studies',
  'Editorial & Quality Assurance Guild',
  'Modern Workforce Credentials Board',
  'Online Research Professionals Association',
  'Digital Content Standards Council',
  'Tech & Language Skills Institute',
];

const startMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const prevStartMonths = ['Feb', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
const prevEndMonths = ['Nov', 'Dec', 'Jan', 'Mar', 'Apr'];

const achievementsByRole = {
  'ai-trainer': [
    'Reviewed 450+ prompt-response pairs monthly with 97% rubric alignment.',
    'Reduced revision cycles by 22% through clearer evidence-based rationale notes.',
    'Flagged edge-case hallucination patterns that improved team review guidelines.',
    'Mentored 4 new reviewers on rubric interpretation and citation standards.',
    'Consistently ranked in the top 10% of the reviewer pool for calibration scores.',
  ],
  'ai-data-annotator': [
    'Labeled 6,000+ text and metadata records with 98.4% inter-annotator agreement.',
    'Identified taxonomy edge cases early, cutting batch rework by 18%.',
    'Consistently completed weekly annotation queues ahead of schedule.',
    'Maintained 99%+ throughput on priority batches during peak project windows.',
    'Suggested label-taxonomy refinements adopted by the project management team.',
  ],
  'ai-response-evaluator': [
    'Evaluated 500+ model outputs per month across accuracy, tone, and instruction following.',
    'Achieved 96%+ calibration scores during bi-weekly senior auditor reviews.',
    'Authored concise rubric clarifications adopted by peer reviewers.',
    'Caught recurring safety and compliance gaps before batch delivery.',
    'Balanced competing quality criteria with documented, reproducible reasoning.',
  ],
  'search-engine-evaluator': [
    'Assessed 1,200+ search query and result sets monthly with high relevance accuracy.',
    'Maintained consistent rating quality across local, informational, and transactional intents.',
    'Summarized recurring ranking issues in weekly quality digests.',
    'Handled multilingual and region-specific queries with documented guideline fidelity.',
    'Trained peers on intent classification, improving team agreement by 12%.',
  ],
  'content-moderator': [
    'Processed 350+ daily submissions while maintaining 98% policy-decision accuracy.',
    'Reduced escalation turnaround time by 20% with clear case documentation.',
    'Supported onboarding checks for new reviewers on updated policy categories.',
    'Handled sensitive cases with discretion, following trauma-informed protocols.',
    'Maintained a perfect confidentiality and data-handling record across projects.',
  ],
  'online-researcher': [
    'Verified 800+ data points across primary and secondary sources with full citations.',
    'Shortened brief turnaround times by 25% using standardized research templates.',
    'Flagged outdated or conflicting records before final client delivery.',
    'Built reusable source directories that cut repeated lookup time by a third.',
    'Delivered concise executive summaries that leads adopted as project references.',
  ],
  transcriptionist: [
    'Delivered 99%+ accuracy transcripts across multi-speaker interviews and meetings.',
    'Maintained consistent turnaround times within 24–48 hour project windows.',
    'Standardized speaker labels and formatting across recurring audio series.',
    'Transcribed 200+ hours of audio spanning multiple accents and technical vocabularies.',
    'Caught and corrected client-side name and terminology errors before publication.',
  ],
  'data-collection-specialist': [
    'Collected and validated 4,500+ structured records with under 1% error rate.',
    'Improved dataset completeness by cross-checking missing fields before handoff.',
    'Documented source exceptions clearly to streamline downstream QA.',
    'Automated repetitive validation steps with spreadsheet formulas, saving ~5 hours/week.',
    'Coordinated with field teams to resolve duplicate and conflicting entries.',
  ],
  'image-video-annotator': [
    'Completed 5,000+ bounding box, segmentation, and timestamp annotations per quarter.',
    'Sustained 97.8% QA pass rates across complex visual edge cases.',
    'Escalated ambiguous frames with concise adjudication notes.',
    'Worked across multiple labeling tools, adapting quickly to new taxonomies.',
    'Helped audit tool configs, reducing mislabeled batches by 15%.',
  ],
  'virtual-assistant': [
    'Coordinated calendars, task trackers, and inbox triage for 3+ concurrent projects.',
    'Reduced missed follow-ups by introducing structured weekly status checklists.',
    'Prepared crisp summary briefs and organized shared cloud folders.',
    'Streamlined meeting scheduling across time zones, cutting reschedules by 30%.',
    'Handled confidential records and client communications with full discretion.',
  ],
  other: [
    'Completed 400+ structured remote tasks while maintaining 97% QA pass rate.',
    'Delivered clear documentation and met 99% of assigned project deadlines.',
    'Helped identify workflow gaps and suggested practical checklist improvements.',
    'Onboarded quickly to new tools and project guidelines with minimal supervision.',
    'Received recurring positive feedback from project leads for reliability.',
  ],
};

const positionByRole = {
  'ai-trainer': ['Senior AI Content Evaluator', 'AI Trainer & Content Reviewer', 'AI Model Feedback Specialist', 'Writing and Evaluation Assistant'],
  'ai-data-annotator': ['Lead Data Annotation Specialist', 'Data Annotation Associate', 'AI Training Data Reviewer', 'Quality Review Assistant'],
  'ai-response-evaluator': ['Senior Response Quality Evaluator', 'AI Response Reviewer', 'Model Output Analyst', 'Content Evaluation Assistant'],
  'search-engine-evaluator': ['Search Quality Rater Team Lead', 'Search Quality Reviewer', 'Relevance Evaluation Analyst', 'Online Research Assistant'],
  'content-moderator': ['Senior Content Moderator', 'Content Moderation Associate', 'Trust & Safety Reviewer', 'Online Safety Reviewer'],
  'online-researcher': ['Senior Research Associate', 'Online Research Associate', 'Fact-Checking Analyst', 'Research and Fact-Checking Assistant'],
  transcriptionist: ['Lead Transcription Specialist', 'Transcription Associate', 'Multilingual Audio Reviewer', 'Language Quality Reviewer'],
  'data-collection-specialist': ['Data Operations Lead', 'Data Collection Associate', 'Data Validation Analyst', 'Data Validation Assistant'],
  'image-video-annotator': ['Senior Visual Annotation Specialist', 'Image and Video Annotation Associate', 'Media Labeling QA Reviewer', 'Visual Quality Reviewer'],
  'virtual-assistant': ['Senior Remote Executive Assistant', 'Remote Administrative Assistant', 'Online Operations Coordinator', 'Virtual Support Specialist'],
  other: ['Senior Remote Project Associate', 'Remote Project Assistant', 'Online Task Coordinator', 'Remote Operations Support Associate'],
};

const responsibilitiesByRole = {
  'ai-trainer': [
    'Reviewed AI-generated answers for relevance, clarity, and factual consistency.',
    'Compared alternative responses against written quality guidelines.',
    'Recorded concise evidence-based feedback for content improvement.',
    'Applied brand voice and safety criteria consistently across every response rated.',
    'Participated in calibration sessions to align scoring with senior reviewers.',
    'Maintained detailed task logs so reviewers could trace every decision.',
  ],
  'ai-data-annotator': [
    'Applied labeling guidelines consistently across text and data examples.',
    'Checked annotation batches for missing labels and taxonomy mismatches.',
    'Escalated ambiguous cases with clear supporting notes.',
    'Followed annotation pipelines in Label Studio and internal QA tools.',
    'Reconciled conflicting labels during adjudication rounds.',
    'Tracked daily throughput targets while keeping accuracy above project thresholds.',
  ],
  'ai-response-evaluator': [
    'Rated generated responses for accuracy, helpfulness, and instruction following.',
    'Compared response pairs using a structured evaluation rubric.',
    'Documented recurring quality issues for review.',
    'Applied preference-ranking guidelines across multilingual conversation samples.',
    'Verified factual claims against source material before scoring.',
    'Provided rationale notes used by engineering teams to fine-tune models.',
  ],
  'search-engine-evaluator': [
    'Reviewed search results for intent match, usefulness, and quality.',
    'Applied rating guidelines to varied query types.',
    'Summarized result-quality patterns for project leads.',
    'Evaluated local, news, and shopping result sets against freshness criteria.',
    'Flagged spam, duplicate, and low-trust pages per policy thresholds.',
    'Completed monthly qualification tests covering updated rating guidelines.',
  ],
  'content-moderator': [
    'Reviewed user-submitted content against documented policy criteria.',
    'Applied consistent actions to clear-cut policy cases.',
    'Escalated sensitive or ambiguous content for secondary review.',
    'Worked within queue SLAs while maintaining decision accuracy.',
    'Logged action rationales for audit and appeal handling.',
    'Kept current with weekly policy updates across content categories.',
  ],
  'online-researcher': [
    'Located and cross-checked information using multiple sources.',
    'Summarized findings in concise, organized research notes.',
    'Tracked source links and flagged conflicting information.',
    'Compiled structured datasets from public and licensed databases.',
    'Verified citations and publication dates before including findings.',
    'Delivered briefing documents tailored to stakeholder requirements.',
  ],
  transcriptionist: [
    'Prepared accurate transcripts from varied audio recordings.',
    'Applied speaker labels and formatting conventions consistently.',
    'Reviewed transcripts for omissions, spelling, and punctuation.',
    'Researched unfamiliar terminology and names for contextual accuracy.',
    'Managed style guides for recurring clients and series.',
    'Used foot-pedal tools and QA workflows to hit turnaround targets.',
  ],
  'data-collection-specialist': [
    'Collected structured records using defined inclusion rules.',
    'Validated entries for completeness and formatting consistency.',
    'Maintained clear notes on exceptions and source quality.',
    'Cleaned and de-duplicated records in spreadsheets before submission.',
    'Followed data-handling and confidentiality procedures for every dataset.',
    'Coordinated with team leads on field definitions and edge cases.',
  ],
  'image-video-annotator': [
    'Applied image and video labels using project taxonomies.',
    'Reviewed bounding, tagging, and timestamp details for consistency.',
    'Flagged unclear visual examples for adjudication.',
    'Handled sequential video frames with frame-accurate boundary marking.',
    'Completed QA spot-checks on peer annotation batches.',
    'Balanced labeling speed with strict guideline adherence.',
  ],
  'virtual-assistant': [
    'Organized digital documents, schedules, and task lists.',
    'Prepared clear written updates and tracked follow-up actions.',
    'Supported routine online research and administrative workflows.',
    'Managed shared calendars and meeting logistics across time zones.',
    'Handled email triage, travel coordination, and expense records.',
    'Maintained SOP documentation for recurring client processes.',
  ],
  other: [
    'Completed structured remote project tasks using written guidelines.',
    'Maintained accurate records and communicated task progress.',
    'Reviewed work for completeness before submission.',
    'Collaborated with distributed teams through async updates.',
    'Adapted quickly to new tools, taxonomies, and project requirements.',
    'Flagged blockers early with suggested resolutions.',
  ],
};

const degreeByRole = {
  'ai-trainer': ['B.A. in English', 'B.A. in Linguistics', 'M.A. in Applied Linguistics', 'B.A. in Creative Writing'],
  'ai-data-annotator': ['B.S. in Information Science', 'B.S. in Data Analytics', 'B.A. in Statistics'],
  'ai-response-evaluator': ['B.A. in Communications', 'B.S. in Cognitive Science', 'B.A. in Philosophy'],
  'search-engine-evaluator': ['B.A. in Communications', 'B.A. in Journalism', 'B.S. in Information Science'],
  'content-moderator': ['B.A. in Sociology', 'B.A. in Psychology', 'B.A. in Criminal Justice'],
  'online-researcher': ['B.A. in English', 'B.A. in History', 'B.A. in Journalism', 'B.S. in Library Science'],
  transcriptionist: ['A.A. in Language Studies', 'B.A. in English', 'B.A. in Foreign Languages'],
  'data-collection-specialist': ['B.S. in Information Science', 'B.S. in Statistics', 'B.A. in Economics'],
  'image-video-annotator': ['A.A. in Digital Media', 'B.A. in Film Studies', 'B.F.A. in Visual Communication'],
  'virtual-assistant': ['B.B.A. in Business Administration', 'A.A.S. in Office Technology', 'B.S. in Management'],
  other: ['B.A. in Communications', 'B.S. in Information Science', 'B.A. in English'],
};

const secondaryCerts = [
  'Remote Work Professional Certificate',
  'Data Quality Fundamentals',
  'Digital Literacy for Knowledge Work',
  'Quality Assurance Principles',
  'Information Evaluation & Citation',
  'Confidentiality & Data Handling',
  'Cross-Cultural Communication at Work',
];

function seededShuffle(items, seed) {
  const arr = items.slice();
  let state = (Math.abs(Math.trunc(seed)) % 2147483646) + 1;
  const next = () => (state = (state * 16807) % 2147483647) / 2147483647;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function slice3(items, offset) {
  const start = offset % Math.max(1, items.length - 2);
  return items.slice(start, start + 3);
}

function createGeneratedBackground(personal, target) {
  const role = getRole(target.role, target.customRole);
  const seed = Math.abs(Number(personal.generationSeed || 0));
  const hash = seed + target.role.length * 7 + target.platform.length * 13 + (personal.fullName || '').length * 3;
  const companies = seededShuffle(employers, hash * 17 + 5).slice(0, 3);
  const positions = slice3(positionByRole[target.role] || positionByRole.other, hash);
  const respPool = responsibilitiesByRole[target.role] || responsibilitiesByRole.other;
  const achievePool = achievementsByRole[target.role] || achievementsByRole.other;
  const university = US_SCHOOLS[(hash * 5 + 3) % US_SCHOOLS.length];
  const issuer = certIssuers[(hash * 3 + 1) % certIssuers.length];
  const secondIssuer = certIssuers[(hash * 7 + 4) % certIssuers.length];
  const degreePool = degreeByRole[target.role] || degreeByRole.other;
  const focus = role.focus.slice(0, 3);
  const year = new Date().getUTCFullYear();
  const startYear = year - 2 - (hash % 3);
  const prevStartYear = startYear - 2 - (hash % 2);
  const earlyStartYear = prevStartYear - 2 - (hash % 2);
  const startMonth = startMonths[hash % startMonths.length];
  const prevStartMonth = prevStartMonths[(hash + 2) % prevStartMonths.length];
  const prevEndMonth = prevEndMonths[(hash + 1) % prevEndMonths.length];
  const earlyStartMonth = startMonths[(hash + 4) % startMonths.length];
  const earlyEndMonth = prevEndMonths[(hash + 3) % prevEndMonths.length];
  const locations = seededShuffle(workLocations, hash * 11 + 2);
  const achievements = seededShuffle(achievePool, hash * 3 + 9);
  const skills = getGeneratedSkills(personal, target, true);
  return {
    hasExperience: true,
    experience: [
      { company: companies[0], position: positions[0], startDate: `${startMonth} ${startYear}`, endDate: 'Present', location: personal.location || 'Remote', responsibilities: seededShuffle(respPool, hash + 1).slice(0, 4), achievements: achievements.slice(0, 2) },
      { company: companies[1], position: positions[1], startDate: `${prevStartMonth} ${prevStartYear}`, endDate: `${prevEndMonth} ${startYear - 1}`, location: locations[0], responsibilities: seededShuffle(respPool, hash + 2).slice(0, 3), achievements: [achievements[2], achievements[3]].filter(Boolean) },
      { company: companies[2], position: positions[2], startDate: `${earlyStartMonth} ${earlyStartYear}`, endDate: `${earlyEndMonth} ${prevStartYear}`, location: locations[1], responsibilities: seededShuffle(respPool, hash + 3).slice(0, 3), achievements: [achievements[4]].filter(Boolean) },
    ],
    education: { degree: degreePool[hash % degreePool.length], university: university.name, location: university.location, graduationYear: String(earlyStartYear - 1), highlights: focus.map((item) => `Relevant coursework in ${item.toLowerCase()}.`).slice(0, 3) },
    certifications: [
      { name: `${role.label} Foundations`, issuer, year: String(year - (hash % 2)) },
      { name: secondaryCerts[(hash * 5 + 1) % secondaryCerts.length], issuer: secondIssuer, year: String(year - 1 - (hash % 3)) },
    ],
    projects: [
      { name: `${role.label} Quality Review Portfolio`, description: `A structured practice portfolio demonstrating ${focus.join(', ').toLowerCase() || 'role-related'} workflows through task evaluations, quality checks, and concise written review notes.`, skills: skills.technical.slice(0, 3) },
      { name: `Remote Workflow Tooling Kit`, description: `A collection of templates, checklists, and lightweight automations built to keep distributed ${focus[0] ? focus[0].toLowerCase() : 'project'} work consistent, auditable, and on schedule.`, skills: skills.tools.slice(0, 3) },
    ],
  };
}

export function getGeneratedSkills(personal, target, generatedBackground) {
  const evidence = getEvidenceSkills(personal, target);
  if (!generatedBackground) return evidence;
  const platform = getPlatform(target.platform);
  const role = getRole(target.role, target.customRole);
  const jobDescription = target.jobDescription.toLowerCase();
  const focus = unique([...role.focus, ...platform.focus])
    .sort((a, b) => Number(jobDescription.includes(b.toLowerCase())) - Number(jobDescription.includes(a.toLowerCase())));
  const technicalByRole = {
    'ai-trainer': ['Prompt evaluation', 'AI response comparison'],
    'ai-data-annotator': ['Annotation workflows', 'Data validation'],
    'ai-response-evaluator': ['Response comparison', 'Fact-checking'],
    'search-engine-evaluator': ['Search relevance analysis'],
    'content-moderator': ['Policy-based content review'],
    'online-researcher': ['Source evaluation', 'Research synthesis'],
    transcriptionist: ['Transcription software', 'Audio playback controls'],
    'data-collection-specialist': ['Data validation workflows'],
    'image-video-annotator': ['Image labeling workflows', 'Video annotation tools'],
    'virtual-assistant': ['Online collaboration tools'],
    other: ['Remote work workflows'],
  };
  return {
    core: unique([...focus, ...evidence.core]).slice(0, 8),
    technical: unique([...(technicalByRole[target.role] || technicalByRole.other), ...evidence.technical]).slice(0, 8),
    tools: unique([...evidence.tools, 'Google Docs', 'Spreadsheets', 'Online research tools']).slice(0, 8),
  };
}

export function generateLocalProfile({ personal, target = personal.target }) {
  target = target || { platform: 'other', role: 'ai-trainer', customRole: '', jobDescription: '' };
  const platform = getPlatform(target.platform);
  const role = getRole(target.role, target.customRole);
  const providedBackground = hasProvidedBackground(personal.background);
  const generatedBackground = !providedBackground;
  const background = providedBackground ? personal.background : createGeneratedBackground(personal, target);
  const skills = getGeneratedSkills(personal, target, generatedBackground);
  const skillPhrase = listSkills(skills);
  const focus = target.jobDescription
    ? [...role.focus, ...platform.focus].find((item) => target.jobDescription.toLowerCase().includes(item.toLowerCase())) || 'the stated role requirements'
    : role.focus[0] || platform.focus[0];
  const latest = background.hasExperience ? background.experience[0] : null;
  const education = background.education;
  let summary;

  if (latest) {
    summary = `${role.label} with experience as ${latest.position} at ${latest.company}${skillPhrase ? ` and a background in ${skillPhrase}` : ''}. Seeking to apply that experience to ${focus} work through ${platform.label}.`;
  } else {
    const foundation = [
      education ? education.degree : '',
      skillPhrase ? `transferable skills in ${skillPhrase}` : '',
      background.projects.length ? `hands-on project experience in ${background.projects[0].name}` : '',
    ].filter(Boolean).join(' and ');
    summary = `${generatedBackground ? '' : 'Entry-level '}${role.label}${foundation ? ` with ${foundation}` : ''}. Seeking to contribute to ${focus} work through ${platform.label}.`;
  }

  return profileSchema.parse({
    professionId: target.role,
    title: role.label,
    summary,
    location: personal.location || null,
    experience: background.hasExperience ? background.experience : [],
    education,
    skills,
    certifications: background.certifications,
    projects: background.projects,
    generatedBackground,
    achievements: background.hasExperience ? background.experience.flatMap((job) => job.achievements).slice(0, 4) : [],
  });
}
