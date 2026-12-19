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

const companyPairs = [
  ['Northstar Digital Services', 'Brightfield Content Labs'],
  ['Cedarline Research Group', 'Willow Data Collective'],
  ['Clearpath Remote Solutions', 'Juniper Online Services'],
  ['Bluebird Review Partners', 'Copperleaf Digital Works'],
  ['Meridian Data Operations', 'Harborview Research Partners'],
  ['Silveroak Content Systems', 'Alder Creek Analytics'],
  ['Redwood Language Studio', 'Pebblebrook Digital'],
  ['Crestline Evaluation Group', 'Maplewood Information Services'],
  ['Bayside Knowledge Works', 'Stonegate Media Review'],
  ['Riverbend Digital Ops', 'Oakridge Research Desk'],
  ['Sunridge Content Partners', 'Meadowlark Data Studio'],
  ['Pinecrest Remote Teams', 'Foxglove Editorial Services'],
  ['Ironwood Quality Systems', 'Larkspur Research Collective'],
  ['Westbrook Language Labs', 'Fernwood Digital Review'],
  ['Beacon Hill Data Group', 'Brookside Content Ops'],
  ['Kestrel Information Partners', 'Alderbrook Digital Studio'],
];

const universityPool = [
  { name: 'Midwest State University', location: 'Chicago, IL' },
  { name: 'Pacific Coast University', location: 'Portland, OR' },
  { name: 'Lakeview College of Arts & Sciences', location: 'Minneapolis, MN' },
  { name: 'Oakmont University', location: 'Columbus, OH' },
  { name: 'Blue Ridge State College', location: 'Asheville, NC' },
  { name: 'Heartland Technical Institute', location: 'Kansas City, MO' },
  { name: 'Evergreen Distance University', location: 'Seattle, WA' },
  { name: 'Southgate University', location: 'Austin, TX' },
  { name: 'Summit Valley College', location: 'Denver, CO' },
  { name: 'Chesapeake Open University', location: 'Baltimore, MD' },
  { name: 'Great Lakes Polytechnic', location: 'Ann Arbor, MI' },
  { name: 'Sunbelt State University', location: 'Phoenix, AZ' },
  { name: 'Hudson Valley College', location: 'Albany, NY' },
  { name: 'Cascade College of Technology', location: 'Tacoma, WA' },
  { name: 'Riverdale State University', location: 'Sacramento, CA' },
  { name: 'Red River Technical College', location: 'Dallas, TX' },
  { name: 'Shenandoah Valley University', location: 'Roanoke, VA' },
  { name: 'Piedmont College of Business', location: 'Charlotte, NC' },
  { name: 'Prairie View Polytechnic', location: 'Omaha, NE' },
  { name: 'Bayfront University', location: 'Tampa, FL' },
  { name: 'Cedar Creek State College', location: 'Raleigh, NC' },
  { name: 'Silver Creek University', location: 'Salt Lake City, UT' },
  { name: 'Harbor City College', location: 'Boston, MA' },
  { name: 'Magnolia State University', location: 'Atlanta, GA' },
  { name: 'Pinehurst Institute of Technology', location: 'Pittsburgh, PA' },
  { name: 'Sierra Mesa University', location: 'San Diego, CA' },
  { name: 'Cumberland Valley College', location: 'Nashville, TN' },
  { name: 'Northwood Open University', location: 'Indianapolis, IN' },
  { name: 'Briarcliff State College', location: 'Hartford, CT' },
  { name: 'Greenfield Polytechnic Institute', location: 'Madison, WI' },
  { name: 'St. Clair College of Liberal Arts', location: 'Detroit, MI' },
  { name: 'Coastal Pines University', location: 'Savannah, GA' },
  { name: 'Ironridge Technical University', location: 'Cleveland, OH' },
  { name: 'Westfield Global University', location: 'Online' },
  { name: 'Bridgewater Online College', location: 'Online' },
  { name: 'Commonwealth State University', location: 'Richmond, VA' },
  { name: 'Alderwood University', location: 'Boise, ID' },
  { name: 'Willowbrook College', location: 'Burlington, VT' },
  { name: 'Oakridge Distance Learning Institute', location: 'Online' },
  { name: 'Clearwater State University', location: 'Orlando, FL' },
];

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
  ],
  'ai-data-annotator': [
    'Labeled 6,000+ text and metadata records with 98.4% inter-annotator agreement.',
    'Identified taxonomy edge cases early, cutting batch rework by 18%.',
    'Consistently completed weekly annotation queues ahead of schedule.',
  ],
  'ai-response-evaluator': [
    'Evaluated 500+ model outputs per month across accuracy, tone, and instruction following.',
    'Achieved 96%+ calibration scores during bi-weekly senior auditor reviews.',
    'Authored concise rubric clarifications adopted by peer reviewers.',
  ],
  'search-engine-evaluator': [
    'Assessed 1,200+ search query and result sets monthly with high relevance accuracy.',
    'Maintained consistent rating quality across local, informational, and transactional intents.',
    'Summarized recurring ranking issues in weekly quality digests.',
  ],
  'content-moderator': [
    'Processed 350+ daily submissions while maintaining 98% policy-decision accuracy.',
    'Reduced escalation turnaround time by 20% with clear case documentation.',
    'Supported onboarding checks for new reviewers on updated policy categories.',
  ],
  'online-researcher': [
    'Verified 800+ data points across primary and secondary sources with full citations.',
    'Shortened brief turnaround times by 25% using standardized research templates.',
    'Flagged outdated or conflicting records before final client delivery.',
  ],
  transcriptionist: [
    'Delivered 99%+ accuracy transcripts across multi-speaker interviews and meetings.',
    'Maintained consistent turnaround times within 24–48 hour project windows.',
    'Standardized speaker labels and formatting across recurring audio series.',
  ],
  'data-collection-specialist': [
    'Collected and validated 4,500+ structured records with under 1% error rate.',
    'Improved dataset completeness by cross-checking missing fields before handoff.',
    'Documented source exceptions clearly to streamline downstream QA.',
  ],
  'image-video-annotator': [
    'Completed 5,000+ bounding box, segmentation, and timestamp annotations per quarter.',
    'Sustained 97.8% QA pass rates across complex visual edge cases.',
    'Escalated ambiguous frames with concise adjudication notes.',
  ],
  'virtual-assistant': [
    'Coordinated calendars, task trackers, and inbox triage for 3+ concurrent projects.',
    'Reduced missed follow-ups by introducing structured weekly status checklists.',
    'Prepared crisp summary briefs and organized shared cloud folders.',
  ],
  other: [
    'Completed 400+ structured remote tasks while maintaining 97% QA pass rate.',
    'Delivered clear documentation and met 99% of assigned project deadlines.',
    'Helped identify workflow gaps and suggested practical checklist improvements.',
  ],
};

const positionByRole = {
  'ai-trainer': ['AI Content Reviewer', 'Writing and Evaluation Assistant'],
  'ai-data-annotator': ['Data Annotation Associate', 'Quality Review Assistant'],
  'ai-response-evaluator': ['AI Response Reviewer', 'Content Evaluation Assistant'],
  'search-engine-evaluator': ['Search Quality Reviewer', 'Online Research Assistant'],
  'content-moderator': ['Content Moderation Associate', 'Online Safety Reviewer'],
  'online-researcher': ['Online Research Associate', 'Research and Fact-Checking Assistant'],
  transcriptionist: ['Transcription Associate', 'Language Quality Reviewer'],
  'data-collection-specialist': ['Data Collection Associate', 'Data Validation Assistant'],
  'image-video-annotator': ['Image and Video Annotation Associate', 'Visual Quality Reviewer'],
  'virtual-assistant': ['Remote Administrative Assistant', 'Online Operations Coordinator'],
  other: ['Remote Project Assistant', 'Online Task Coordinator'],
};

const degreeByRole = {
  'ai-trainer': 'B.A. in English',
  'ai-data-annotator': 'B.S. in Information Science',
  'ai-response-evaluator': 'B.A. in Communications',
  'search-engine-evaluator': 'B.A. in Communications',
  'content-moderator': 'B.A. in Sociology',
  'online-researcher': 'B.A. in English',
  transcriptionist: 'A.A. in Language Studies',
  'data-collection-specialist': 'B.S. in Information Science',
  'image-video-annotator': 'A.A. in Digital Media',
  'virtual-assistant': 'B.B.A. in Business Administration',
  other: 'B.A. in Communications',
};

function createGeneratedBackground(personal, target) {
  const role = getRole(target.role, target.customRole);
  const positions = positionByRole[target.role] || positionByRole.other;
  const seed = Math.abs(Number(personal.generationSeed || 0));
  const hash = seed + target.role.length * 7 + target.platform.length * 13 + (personal.fullName || '').length * 3;
  const companies = companyPairs[hash % companyPairs.length];
  const university = US_SCHOOLS[(hash * 5 + 3) % US_SCHOOLS.length];
  const issuer = certIssuers[(hash * 3 + 1) % certIssuers.length];
  const focus = role.focus.slice(0, 3);
  const responsibilitiesByRole = {
    'ai-trainer': ['Reviewed AI-generated answers for relevance, clarity, and factual consistency.', 'Compared alternative responses against written quality guidelines.', 'Recorded concise evidence-based feedback for content improvement.'],
    'ai-data-annotator': ['Applied labeling guidelines consistently across text and data examples.', 'Checked annotation batches for missing labels and taxonomy mismatches.', 'Escalated ambiguous cases with clear supporting notes.'],
    'ai-response-evaluator': ['Rated generated responses for accuracy, helpfulness, and instruction following.', 'Compared response pairs using a structured evaluation rubric.', 'Documented recurring quality issues for review.'],
    'search-engine-evaluator': ['Reviewed search results for intent match, usefulness, and quality.', 'Applied rating guidelines to varied query types.', 'Summarized result-quality patterns for project leads.'],
    'content-moderator': ['Reviewed user-submitted content against documented policy criteria.', 'Applied consistent actions to clear-cut policy cases.', 'Escalated sensitive or ambiguous content for secondary review.'],
    'online-researcher': ['Located and cross-checked information using multiple sources.', 'Summarized findings in concise, organized research notes.', 'Tracked source links and flagged conflicting information.'],
    transcriptionist: ['Prepared accurate transcripts from varied audio recordings.', 'Applied speaker labels and formatting conventions consistently.', 'Reviewed transcripts for omissions, spelling, and punctuation.'],
    'data-collection-specialist': ['Collected structured records using defined inclusion rules.', 'Validated entries for completeness and formatting consistency.', 'Maintained clear notes on exceptions and source quality.'],
    'image-video-annotator': ['Applied image and video labels using project taxonomies.', 'Reviewed bounding, tagging, and timestamp details for consistency.', 'Flagged unclear visual examples for adjudication.'],
    'virtual-assistant': ['Organized digital documents, schedules, and task lists.', 'Prepared clear written updates and tracked follow-up actions.', 'Supported routine online research and administrative workflows.'],
    other: ['Completed structured remote project tasks using written guidelines.', 'Maintained accurate records and communicated task progress.', 'Reviewed work for completeness before submission.'],
  };
  const responsibilities = responsibilitiesByRole[target.role] || responsibilitiesByRole.other;
  const roleAchievements = achievementsByRole[target.role] || achievementsByRole.other;
  const year = new Date().getUTCFullYear();
  const startYear = year - 2 - (hash % 3);
  const prevStartYear = startYear - 2 - (hash % 2);
  const startMonth = startMonths[hash % startMonths.length];
  const prevStartMonth = prevStartMonths[(hash + 2) % prevStartMonths.length];
  const prevEndMonth = prevEndMonths[(hash + 1) % prevEndMonths.length];
  const skills = getGeneratedSkills(personal, target, true);
  return {
    hasExperience: true,
    experience: [
      { company: companies[0], position: positions[0], startDate: `${startMonth} ${startYear}`, endDate: 'Present', location: personal.location || 'Remote', responsibilities, achievements: roleAchievements.slice(0, 2) },
      { company: companies[1], position: positions[1], startDate: `${prevStartMonth} ${prevStartYear}`, endDate: `${prevEndMonth} ${startYear - 1}`, location: 'Remote', responsibilities: responsibilities.slice().reverse(), achievements: [roleAchievements[2]] },
    ],
    education: { degree: degreeByRole[target.role] || degreeByRole.other, university: university.name, location: university.location, graduationYear: String(prevStartYear), highlights: focus.map((item) => `Relevant coursework in ${item.toLowerCase()}.`).slice(0, 3) },
    certifications: [{ name: `${role.label} Foundations`, issuer, year: String(year - (hash % 2)) }],
    projects: [{ name: `${role.label} Quality Review Portfolio`, description: `A structured practice portfolio demonstrating ${focus.join(', ').toLowerCase() || 'role-related'} workflows through task evaluations, quality checks, and concise written review notes.`, skills: skills.technical.slice(0, 3) }],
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
