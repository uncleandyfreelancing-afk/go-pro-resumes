import { z } from 'zod';
import { generateLocalProfile, getEvidenceSkills, profileSchema } from './generator.js';
import { getPlatform, getRole } from './data/platforms.js';

const tailoringSchema = z.object({
  summary: z.string().min(50).max(900),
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
  const allowedSkills = getEvidenceSkills(personal, target);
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
        system: 'You tailor resumes for remote-work platforms. Never invent employment, degrees, certifications, platform experience, technical qualifications, metrics, projects, or achievements. The selected platform is an application target, never an employer unless the user separately provided it as work history. Use only supplied facts. Entry-level candidates must not be given fabricated experience. A supplied job description takes priority over generic platform suggestions, but unsupported requirements must not be claimed as user qualifications. Return only valid JSON with no markdown.',
        messages: [{
          role: 'user',
          content: `Write a professional summary and select role-relevant skills for a ${role.label} resume targeting ${platform.label}. Platform focus areas are guidance only: ${platform.focus.join(', ')}. The summary must be ATS-friendly, natural, specific, and no longer than 110 words. Do not imply that the user has worked for the platform. Select skills ONLY from the exact allowedSkills arrays; do not create or normalize new skill names. If an array is empty, return an empty array. Return {"summary":"...","skills":{"core":[],"technical":[],"tools":[]}}.\n\n${JSON.stringify({ background: personal.background, userSkills: personal.skills, location: personal.location, jobDescription: target.jobDescription, allowedSkills })}`,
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
