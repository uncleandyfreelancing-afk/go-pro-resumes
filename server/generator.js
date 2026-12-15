import { randomInt } from 'node:crypto';
import { z } from 'zod';
import { professions } from './data/professions.js';
import { companyPools, locations, universities } from './data/locations.js';

export const TEMPLATES = ['modern', 'corporate', 'minimalist', 'executive', 'technical', 'creative'];

const skillListSchema = z.array(z.string().trim().min(1, 'Skill names cannot be empty.').max(50, 'Skills must be 50 characters or fewer.')).max(12, 'Add no more than 12 skills per category.').default([]);
export const userSkillsSchema = z.object({
  core: skillListSchema,
  technical: skillListSchema,
  tools: skillListSchema,
}).default({ core: [], technical: [], tools: [] });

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
  skills: userSkillsSchema,
});

const locationSchema = z.object({
  city: z.string().min(2).max(60),
  state: z.string().min(2).max(60),
  stateCode: z.string().length(2),
});

export const profileSchema = z.object({
  professionId: z.string().min(2).max(80),
  title: z.string().min(2).max(100),
  summary: z.string().min(80).max(900),
  location: locationSchema,
  experience: z.array(z.object({
    company: z.string().min(2).max(100),
    position: z.string().min(2).max(100),
    startDate: z.string().min(4).max(30),
    endDate: z.string().min(4).max(30),
    location: z.string().min(3).max(100),
    responsibilities: z.array(z.string().min(10).max(350)).min(2).max(5),
    achievement: z.string().min(10).max(350),
  })).min(2).max(4),
  education: z.object({
    degree: z.string().min(2).max(120),
    university: z.string().min(2).max(120),
    location: z.string().min(3).max(100),
    graduationYear: z.number().int().min(1950).max(2035),
    highlights: z.array(z.string().min(3).max(250)).min(1).max(3),
  }),
  skills: z.object({
    core: z.array(z.string().min(1).max(80)).min(4).max(10),
    technical: z.array(z.string().min(1).max(80)).min(4).max(10),
    tools: z.array(z.string().min(1).max(80)).min(4).max(10),
  }),
  certifications: z.array(z.object({
    name: z.string().min(2).max(140),
    issuer: z.string().min(2).max(120),
    year: z.number().int().min(1950).max(2035),
  })).min(1).max(4),
  achievements: z.array(z.string().min(10).max(350)).min(2).max(4),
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

const pick = (items) => items[randomInt(items.length)];
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export function sample(items, count) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export function chooseProfession(avoidProfessions = []) {
  const fresh = professions.filter((item) => !avoidProfessions.includes(item.id));
  return pick(fresh.length ? fresh : professions);
}

export function formatLocation(location) {
  return `${location.city}, ${location.stateCode}`;
}

function monthYear(date) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
}

function employmentPeriods(count, totalMonths) {
  const now = new Date();
  const currentMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const minimum = 6;
  const total = Math.max(totalMonths, count * minimum);
  const base = Math.floor(total / count);
  const periods = [];
  let startMonthsAgo = total;

  for (let index = count - 1; index >= 0; index -= 1) {
    const monthsAgo = index === 0 ? 0 : Math.max(0, startMonthsAgo - base - randomInt(Math.min(7, Math.max(1, base))));
    const start = new Date(currentMonth);
    start.setUTCMonth(start.getUTCMonth() - startMonthsAgo);
    const end = new Date(currentMonth);
    end.setUTCMonth(end.getUTCMonth() - monthsAgo);
    periods.unshift({
      startDate: monthYear(start),
      endDate: index === 0 ? 'Present' : monthYear(end),
    });
    startMonthsAgo = monthsAgo;
  }
  return periods;
}

export function generateLocalProfile({ dob, avoidProfessions = [], professionId, location: requestedLocation } = {}) {
  const profession = professionId ? professions.find((item) => item.id === professionId) : chooseProfession(avoidProfessions);
  if (!profession) throw new Error('Unknown profession.');
  const location = requestedLocation || pick(locations);
  const currentYear = new Date().getUTCFullYear();
  const birthYear = Number(dob.slice(0, 4));
  const graduationYear = Math.min(currentYear, birthYear + 22);
  const yearsExperience = Math.max(1, Math.min(35, currentYear - graduationYear));
  const count = yearsExperience < 5 ? 2 : yearsExperience < 11 ? randomInt(2, 4) : randomInt(3, 5);
  const periods = employmentPeriods(count, yearsExperience * 12 + randomInt(7));
  const companies = sample(companyPools[profession.sector], count);
  const responsibilityPool = sample(profession.responsibilities, profession.responsibilities.length);
  const achievementPool = sample(profession.achievements, profession.achievements.length);
  const currentLevel = yearsExperience >= 12 ? 2 : yearsExperience >= 4 ? 1 : 0;

  const experience = periods.map((period, index) => {
    const level = Math.max(0, currentLevel - (index > 1 ? 1 : 0));
    const jobLocation = index === 0 || randomInt(3) > 0 ? location : pick(locations);
    const responsibilities = [0, 1, 2].map((offset) => responsibilityPool[(index * 3 + offset) % responsibilityPool.length]);
    return {
      company: companies[index] || `${pick(companyPools[profession.sector])}`,
      position: profession.titles[level],
      ...period,
      location: formatLocation(jobLocation),
      responsibilities,
      achievement: achievementPool[index % achievementPool.length],
    };
  });

  const university = pick(universities);
  const skills = {
    core: sample(profession.core, 6),
    technical: sample(profession.technical, 6),
    tools: sample(profession.tools, 6),
  };
  const experiencePhrase = yearsExperience <= 1 ? 'an early-career foundation' : `${yearsExperience}+ years of experience`;
  const closing = pick([
    'Known for bringing structure, curiosity, and follow-through to every challenge.',
    'Comfortable turning ambitious goals into practical, measurable outcomes.',
    'Values thoughtful collaboration, clear communication, and continuous improvement.',
    'Brings a steady, solutions-oriented approach to fast-moving teams.',
  ]);
  const summary = `${capitalize(pick(profession.strengths))} with ${experiencePhrase} ${pick(profession.focus)}. Combines ${skills.core[0].toLowerCase()}, ${skills.core[1].toLowerCase()}, and ${skills.technical[0].toLowerCase()} to deliver meaningful results. ${closing}`;
  const earliestCredentialYear = Math.min(currentYear, graduationYear);

  return profileSchema.parse({
    professionId: profession.id,
    title: profession.title,
    summary,
    location,
    experience,
    education: {
      degree: pick(profession.degrees),
      university: university.name,
      location: `${university.city}, ${university.state}`,
      graduationYear,
      highlights: [
        `Relevant coursework: ${sample(profession.technical, 3).join(', ')}`,
        pick(['Dean’s List recognition', 'Senior capstone project with community partner', 'Academic scholarship recipient', 'Student organization leadership']),
      ],
    },
    skills,
    certifications: sample(profession.certifications, 2).map((certification) => ({
      ...certification,
      year: earliestCredentialYear + randomInt(Math.max(1, currentYear - earliestCredentialYear + 1)),
    })),
    achievements: sample(profession.achievements, 3),
  });
}
