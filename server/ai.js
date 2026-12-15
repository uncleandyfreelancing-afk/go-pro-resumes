import { randomInt } from 'node:crypto';
import { calculateAge, chooseProfession, generateLocalProfile, profileSchema } from './generator.js';
import { locations } from './data/locations.js';

const pick = (items) => items[randomInt(items.length)];

async function generateWithAI({ dob, profession, location }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);
  const age = calculateAge(dob);
  const currentYear = new Date().getUTCFullYear();
  const graduationYear = Math.min(currentYear, Number(dob.slice(0, 4)) + 22);
  const yearsExperience = Math.max(1, Math.min(35, currentYear - graduationYear));

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
        max_tokens: 5000,
        temperature: 1,
        system: 'You write original, realistic FICTIONAL resume samples for a design and testing tool. Never use a real person\'s career history. Invent every employer. Every qualification, achievement, employment record, and certification is an unverified fictional sample. Use geographically accurate US cities and states. Return only valid JSON matching the requested shape, with no markdown or commentary.',
        messages: [{
          role: 'user',
          content: `Create one complete fictional US resume profile for a ${profession.title} based in ${location.city}, ${location.state}. The fictional career timeline should fit someone approximately ${age} years old with about ${yearsExperience} years of post-education experience. Use 2–4 roles, ending in a current role. Do not include a name or any contact details. Do not reuse well-known employers. Use plausible invented company names. Include specific but believable quantified achievements. Return JSON with exactly this shape:
{
  "professionId": "${profession.id}",
  "title": "${profession.title}",
  "summary": "80–900 character professional summary",
  "location": {"city":"${location.city}","state":"${location.state}","stateCode":"${location.stateCode}"},
  "experience": [{"company":"","position":"","startDate":"Mon YYYY","endDate":"Present or Mon YYYY","location":"City, ST","responsibilities":["3 detailed responsibilities"],"achievement":"1 quantified achievement"}],
  "education": {"degree":"","university":"","location":"City, ST","graduationYear":${graduationYear},"highlights":["1–2 academic details"]},
  "skills": {"core":["6 skills"],"technical":["6 skills"],"tools":["6 tools"]},
  "certifications": [{"name":"","issuer":"","year":2024}],
  "achievements": ["3 distinct career highlights"]
}`,
        }],
      }),
    });

    if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
    const payload = await response.json();
    const text = payload.content?.filter((item) => item.type === 'text').map((item) => item.text).join('') || '';
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    return profileSchema.parse(JSON.parse(cleaned));
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateProfile({ dob, avoidProfessions = [] }) {
  const profession = chooseProfession(avoidProfessions);
  const location = pick(locations);

  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const profile = await generateWithAI({ dob, profession, location });
      return { profile, generationMode: 'ai' };
    } catch (error) {
      console.warn(`AI generation unavailable; using built-in engine (${error.message}).`);
    }
  }

  return {
    profile: generateLocalProfile({ dob, professionId: profession.id, location }),
    generationMode: 'builtin',
  };
}
