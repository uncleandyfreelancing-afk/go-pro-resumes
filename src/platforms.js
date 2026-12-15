export const PLATFORMS = [
  { id: 'appen', label: 'Appen' },
  { id: 'unshake', label: 'Unshake (unverified)' },
  { id: 'outlier', label: 'Outlier' },
  { id: 'oneforma', label: 'OneForma' },
  { id: 'micro1', label: 'Micro1' },
  { id: 'dataannotation', label: 'DataAnnotation' },
  { id: 'scale-ai', label: 'Scale AI' },
  { id: 'telus-digital', label: 'TELUS Digital AI' },
  { id: 'remotasks', label: 'Remotasks' },
  { id: 'microworkers', label: 'Microworkers' },
  { id: 'other', label: 'Other' },
];

export const ROLES = [
  { id: 'ai-trainer', label: 'AI Trainer' },
  { id: 'ai-data-annotator', label: 'AI Data Annotator' },
  { id: 'ai-response-evaluator', label: 'AI Response Evaluator' },
  { id: 'search-engine-evaluator', label: 'Search Engine Evaluator' },
  { id: 'content-moderator', label: 'Content Moderator' },
  { id: 'online-researcher', label: 'Online Researcher' },
  { id: 'transcriptionist', label: 'Transcriptionist' },
  { id: 'data-collection-specialist', label: 'Data Collection Specialist' },
  { id: 'image-video-annotator', label: 'Image and Video Annotator' },
  { id: 'virtual-assistant', label: 'Virtual Assistant' },
  { id: 'other', label: 'Other relevant remote role' },
];

export function platformLabel(id) {
  return PLATFORMS.find((platform) => platform.id === id)?.label || 'Other';
}

export function roleLabel(target) {
  if (target?.role === 'other' && target.customRole) return target.customRole;
  return ROLES.find((role) => role.id === target?.role)?.label || 'Remote Professional';
}
