import { z } from 'zod';
import { generateLocalProfile, getGeneratedSkills, profileSchema } from './generator.js';
import { getPlatform, getRole } from './data/platforms.js';

const tailoringSchema = z.object({
  summary: z.string().min(50).max(900).refine((text) => !/sample|fiction/i.test(text), 'Summary must not call the resume a sample.'),
  skills: z.object({
    core: z.array(z.string().max(50)).max(8),
    technical: z.array(z.string().max(50)).max(8),
    tools: z.array(z.string().max(50)).max(8),
  }),
});

async function generateWithAI({ personal, target }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);
  const localProfile = generateLocalProfile({ personal, target });
  const allowedSkills = getGeneratedSkills(personal, target, localProfile.generatedBackground);
  const platform = getPlatform(target.platform);
  const role = getRole(target.role, target.customRole);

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
        max_tokens: 2000,
        temperature: 0.7,
        system: 'You tailor genuine resumes for remote-work platforms. Never invent employment, degrees, certifications, platform experience, technical qualifications, projects, metrics, or achievements. The selected platform is an application target, never an employer. Use only supplied facts. Entry-level candidates must not be given fabricated experience. A supplied job description takes priority over generic platform suggestions, but unsupported requirements must not be claimed as verified user qualifications. Do not call the resume a sample. Return only valid JSON with no markdown.',
        messages: [{
          role: 'user',
          content: `Write a professional summary and select role-relevant competencies for a genuine ${role.label} resume targeting ${platform.label}. Platform focus areas are guidance only: ${platform.focus.join(', ')}. The summary must be ATS-friendly, natural, specific, no longer than 110 words, and must not call the resume a sample. Do not imply platform employment or invent background. Select skills ONLY from the exact allowedSkills arrays; do not create or normalize new skill names. If an array is empty, return an empty array. Return {"summary":"...","skills":{"core":[],"technical":[],"tools":[]}}.\n\n${JSON.stringify({ generatedBackground: localProfile.generatedBackground, generatedProfile: { experience: localProfile.experience, education: localProfile.education, projects: localProfile.projects }, userSkills: personal.skills, location: personal.location, jobDescription: target.jobDescription, allowedSkills })}`,
        }],
      }),
    });
    if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
    const payload = await response.json();
    const text = payload.content?.filter((item) => item.type === 'text').map((item) => item.text).join('') || '';
    const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const tailored = tailoringSchema.parse(JSON.parse(cleaned));
    for (const category of ['core', 'technical', 'tools']) {
      const allowed = new Set(allowedSkills[category]);
      if (tailored.skills[category].some((skill) => !allowed.has(skill))) throw new Error('AI returned an unsupported skill.');
    }
    return profileSchema.parse({ ...localProfile, summary: tailored.summary, skills: tailored.skills });
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateProfile({ personal, target = personal.target }) {
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const profile = await generateWithAI({ personal, target });
      return { profile, generationMode: 'ai' };
    } catch (error) {
      console.warn(`AI tailoring unavailable; using built-in engine (${error.message}).`);
    }
  }
  return { profile: generateLocalProfile({ personal, target }), generationMode: 'builtin' };
}
