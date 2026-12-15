export const platforms = [
  { id: 'appen', label: 'Appen', focus: ['data collection', 'search evaluation', 'language assessment', 'content evaluation', 'data quality'] },
  { id: 'unshake', label: 'Unshake (unverified)', focus: ['remote task completion', 'online research', 'written communication'], unverified: true },
  { id: 'outlier', label: 'Outlier', focus: ['AI response evaluation', 'writing and editing', 'critical reasoning', 'instruction following', 'fact-checking', 'domain-specific knowledge'] },
  { id: 'oneforma', label: 'OneForma', focus: ['data annotation', 'audio collection', 'transcription', 'language tasks', 'data validation'] },
  { id: 'micro1', label: 'Micro1', focus: ['AI training', 'subject-matter expertise', 'problem-solving', 'communication', 'role-relevant technical skills'] },
  { id: 'dataannotation', label: 'DataAnnotation', focus: ['AI response assessment', 'analytical reasoning', 'written communication', 'research', 'accuracy and consistency'] },
  { id: 'scale-ai', label: 'Scale AI', focus: ['AI data quality', 'response evaluation', 'annotation review', 'guideline compliance', 'domain-specific analysis'] },
  { id: 'telus-digital', label: 'TELUS Digital AI', focus: ['search engine evaluation', 'online research', 'content relevance assessment', 'language proficiency', 'guideline compliance'] },
  { id: 'remotasks', label: 'Remotasks', focus: ['image and video annotation', 'data categorization', 'data collection', 'visual quality review', 'instruction following'] },
  { id: 'microworkers', label: 'Microworkers', focus: ['microtask completion', 'data collection', 'transcription', 'online research', 'accuracy'] },
  { id: 'other', label: 'Other', focus: ['remote collaboration', 'written communication', 'online research', 'task ownership'] },
];

export const roles = [
  { id: 'ai-trainer', label: 'AI Trainer', focus: ['instruction following', 'critical reasoning', 'written communication', 'AI response improvement'] },
  { id: 'ai-data-annotator', label: 'AI Data Annotator', focus: ['data labeling', 'accuracy and consistency', 'guideline compliance', 'quality review'] },
  { id: 'ai-response-evaluator', label: 'AI Response Evaluator', focus: ['response comparison', 'fact-checking', 'analytical reasoning', 'written feedback'] },
  { id: 'search-engine-evaluator', label: 'Search Engine Evaluator', focus: ['search relevance', 'online research', 'query interpretation', 'content evaluation'] },
  { id: 'content-moderator', label: 'Content Moderator', focus: ['policy application', 'content review', 'judgment and consistency', 'escalation documentation'] },
  { id: 'online-researcher', label: 'Online Researcher', focus: ['source evaluation', 'fact-checking', 'research synthesis', 'written communication'] },
  { id: 'transcriptionist', label: 'Transcriptionist', focus: ['audio transcription', 'listening accuracy', 'language proficiency', 'formatting and proofreading'] },
  { id: 'data-collection-specialist', label: 'Data Collection Specialist', focus: ['data collection', 'data validation', 'instruction following', 'accuracy'] },
  { id: 'image-video-annotator', label: 'Image and Video Annotator', focus: ['image labeling', 'video annotation', 'visual attention to detail', 'guideline compliance'] },
  { id: 'virtual-assistant', label: 'Virtual Assistant', focus: ['remote administration', 'written communication', 'organization', 'task coordination'] },
  { id: 'other', label: 'Other relevant remote role', focus: ['remote collaboration', 'written communication', 'online research', 'task ownership'] },
];

export const PLATFORM_IDS = platforms.map((platform) => platform.id);
export const ROLE_IDS = roles.map((role) => role.id);

export function getPlatform(id) {
  return platforms.find((platform) => platform.id === id) || platforms.at(-1);
}

export function getRole(id, customRole = '') {
  if (id === 'other' && customRole.trim()) return { ...roles.at(-1), label: customRole.trim() };
  return roles.find((role) => role.id === id) || roles.at(-1);
}
