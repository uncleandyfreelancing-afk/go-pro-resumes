import { z } from 'zod';
import { getPlatform, getRole, PLATFORM_IDS, ROLE_IDS } from './data/platforms.js';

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
  phone: z.string().trim().transform((value) => value.replace(/[\s().-]/g, '')).refine((value) => /^\+?1?\d{10}$/.test(value), 'Enter a valid 10-digit US phone number.').transform((value) => {
    const digits = value.replace(/\D/g, '').slice(-10);
    return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }),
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
];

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
  const platform = getPlatform(target.platform);
  const role = getRole(target.role, target.customRole);
  const seed = personal.generationSeed || 0;
  const age = calculateAge(personal.dob);
  const currentYear = new Date().getUTCFullYear();
  const birthYear = Number(personal.dob.slice(0, 4));
  const companies = companyPairs[seed % companyPairs.length];
  const positions = positionByRole[target.role] || positionByRole.other;
  const hasExperience = age >= 23;
  const experience = hasExperience ? [
    {
      company: companies[0],
      position: positions[0],
      startDate: `Jan ${currentYear - 2}`,
      endDate: 'Present',
      location: 'Remote',
      responsibilities: [
        `Completed assigned ${role.focus[0]} tasks using detailed written guidelines`,
        `Documented ${platform.focus[0]} observations and escalated unclear cases`,
        'Maintained organized records of task decisions and review notes',
      ],
      achievements: ['Recognized for consistent attention to detail and dependable task completion'],
    },
    {
      company: companies[1],
      position: positions[1],
      startDate: `Jun ${currentYear - 4}`,
      endDate: `Dec ${currentYear - 2}`,
      location: 'Remote',
      responsibilities: [
        `Supported ${role.focus[1] || role.focus[0]} workflows for remote project teams`,
        'Checked work for accuracy, consistency, and instruction compliance',
        'Communicated questions and findings with project coordinators',
      ],
      achievements: ['Created a personal checklist that improved review consistency'],
    },
  ] : [];

  return {
    hasExperience,
    experience,
    education: {
      degree: degreeByRole[target.role] || degreeByRole.other,
      university: ['Northfield State University', 'Cedar Valley College', 'Lakeshore State College'][seed % 3],
      location: 'United States',
      graduationYear: String(Math.min(currentYear, birthYear + 22)),
      highlights: [
        `Coursework in ${role.focus[0]} and ${role.focus[1] || 'written communication'}`,
        `Completed a capstone project focused on ${platform.focus[0]}`,
      ],
    },
    certifications: [{
      name: `${role.label} Foundations`,
      issuer: seed % 2 ? 'Digital Skills Institute' : 'RemoteWork Academy',
      year: String(currentYear - 1),
    }],
    projects: [{
      name: `${role.label} Practice Project`,
      description: `Completed a guided practice project involving ${role.focus.join(', ')}. Documented decisions, checked sources, and reviewed final work for clarity and consistency.`,
      skills: unique([role.focus[0], platform.focus[0], 'Written communication']).slice(0, 4),
    }],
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
  const background = providedBackground ? personal.background : createGeneratedBackground(personal, target);
  const generatedBackground = !providedBackground;
  const skills = getGeneratedSkills(personal, target, generatedBackground);
  const skillPhrase = listSkills(skills);
  const focus = target.jobDescription
    ? [...role.focus, ...platform.focus].find((item) => target.jobDescription.toLowerCase().includes(item.toLowerCase())) || 'the stated role requirements'
    : role.focus[0] || platform.focus[0];
  const latest = background.hasExperience ? background.experience[0] : null;
  const education = background.education;
  let summary;

  if (latest) {
    summary = `${generatedBackground ? 'Fictional ' : ''}${role.label} ${generatedBackground ? 'profile' : 'candidate'} with experience as ${latest.position} at ${latest.company}${skillPhrase ? ` and a background in ${skillPhrase}` : ''}. Seeking to apply that experience to ${focus} work through ${platform.label}.`;
  } else {
    const foundation = [
      education ? education.degree : '',
      skillPhrase ? `transferable skills in ${skillPhrase}` : '',
      background.projects.length ? `hands-on project experience in ${background.projects[0].name}` : '',
    ].filter(Boolean).join(' and ');
    summary = `Entry-level ${generatedBackground ? 'fictional ' : ''}${role.label}${foundation ? ` with ${foundation}` : ''}. Seeking to contribute to ${focus} work through ${platform.label}.`;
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
