export const platforms = [
  { id: 'appen', label: 'Appen', category: 'AI Training & Data', focus: ['data collection', 'search evaluation', 'language assessment', 'content evaluation', 'data quality'] },
  { id: 'unshake', label: 'Unshake (unverified)', category: 'AI Training & Data', focus: ['remote task completion', 'online research', 'written communication'], unverified: true },
  { id: 'outlier', label: 'Outlier', category: 'AI Training & Data', focus: ['AI response evaluation', 'writing and editing', 'critical reasoning', 'instruction following', 'fact-checking', 'domain-specific knowledge'] },
  { id: 'oneforma', label: 'OneForma', category: 'AI Training & Data', focus: ['data annotation', 'audio collection', 'transcription', 'language tasks', 'data validation'] },
  { id: 'micro1', label: 'Micro1', category: 'AI Training & Data', focus: ['AI training', 'subject-matter expertise', 'problem-solving', 'communication', 'role-relevant technical skills'] },
  { id: 'dataannotation', label: 'DataAnnotation', category: 'AI Training & Data', focus: ['AI response assessment', 'analytical reasoning', 'written communication', 'research', 'accuracy and consistency'] },
  { id: 'scale-ai', label: 'Scale AI', category: 'AI Training & Data', focus: ['AI data quality', 'response evaluation', 'annotation review', 'guideline compliance', 'domain-specific analysis'] },
  { id: 'telus-digital', label: 'TELUS Digital AI', category: 'AI Training & Data', focus: ['search engine evaluation', 'online research', 'content relevance assessment', 'language proficiency', 'guideline compliance'] },
  { id: 'remotasks', label: 'Remotasks', category: 'AI Training & Data', focus: ['image and video annotation', 'data categorization', 'data collection', 'visual quality review', 'instruction following'] },
  { id: 'microworkers', label: 'Microworkers', category: 'AI Training & Data', focus: ['microtask completion', 'data collection', 'transcription', 'online research', 'accuracy'] },
  { id: 'alignerr', label: 'Alignerr', category: 'AI Training & Data', focus: ['AI response evaluation', 'critical reasoning', 'domain expertise', 'writing and editing', 'model alignment review'] },
  { id: 'mercor', label: 'Mercor', category: 'AI Training & Data', focus: ['AI training', 'expert review', 'domain-specific analysis', 'technical evaluation', 'written communication'] },
  { id: 'handshake-ai', label: 'Handshake AI', category: 'AI Training & Data', focus: ['AI training', 'early-career expertise', 'response evaluation', 'research', 'written communication'] },
  { id: 'turing', label: 'Turing', category: 'AI Training & Data', focus: ['AI model training', 'coding evaluation', 'technical problem-solving', 'domain expertise', 'remote collaboration'] },
  { id: 'sme-careers', label: 'SME Careers (SuperAnnotate)', category: 'AI Training & Data', focus: ['subject-matter expertise', 'AI data annotation', 'model evaluation', 'domain-specific review', 'quality assurance'] },
  { id: 'meridial', label: 'Meridial (Invisible Technologies)', category: 'AI Training & Data', focus: ['expert AI training', 'model evaluation', 'domain-specific task authoring', 'safety review', 'data annotation'] },
  { id: 'aligned-labs', label: 'Aligned Labs', category: 'AI Training & Data', focus: ['frontier model evaluation', 'expert reasoning', 'AI training', 'domain-specific analysis', 'written feedback'] },
  { id: 'rws-trainai', label: 'RWS TrainAI', category: 'AI Training & Data', focus: ['language assessment', 'data collection', 'annotation', 'transcription', 'content evaluation'] },
  { id: 'imerit', label: 'iMerit', category: 'AI Training & Data', focus: ['image and video annotation', 'text and audio labeling', 'AI data validation', 'domain-specific review', 'quality assurance'] },
  { id: 'cloudfactory', label: 'CloudFactory', category: 'AI Training & Data', focus: ['data annotation', 'data curation', 'quality assurance', 'transcription', 'content moderation'] },
  { id: 'sama', label: 'Sama', category: 'AI Training & Data', focus: ['computer vision annotation', 'language data review', 'multimodal labeling', 'quality assurance', 'data validation'] },
  { id: 'mindrift', label: 'Mindrift (formerly Toloka)', category: 'AI Training & Data', focus: ['AI response evaluation', 'expert reasoning', 'data annotation', 'domain-specific review', 'written feedback'] },
  { id: 'crowdgen', label: 'CrowdGen by Appen', category: 'AI Training & Data', focus: ['speech collection', 'search evaluation', 'data annotation', 'survey tasks', 'language assessment'] },
  { id: 'clickworker', label: 'Clickworker', category: 'AI Training & Data', focus: ['text creation', 'categorization', 'search evaluation', 'audio collection', 'app testing'] },
  { id: 'sproutgigs', label: 'SproutGigs', category: 'AI Training & Data', focus: ['microtask completion', 'data collection', 'online research', 'app testing', 'content review'] },
  { id: 'prolific', label: 'Prolific', category: 'AI Training & Data', focus: ['research participation', 'survey responses', 'data collection', 'written communication', 'attention to detail'] },
  { id: 'welocalize', label: 'Welocalize', category: 'AI Training & Data', focus: ['language assessment', 'search evaluation', 'content review', 'translation support', 'data quality'] },
  { id: 'taskus', label: 'TaskUs', category: 'AI Training & Data', focus: ['content moderation', 'data annotation', 'customer support', 'AI data review', 'quality assurance'] },
  { id: 'modsquad', label: 'ModSquad', category: 'AI Training & Data', focus: ['content moderation', 'community management', 'customer support', 'social media review', 'written communication'] },

  { id: 'upwork', label: 'Upwork', category: 'Freelance Marketplaces', focus: ['proposal writing', 'client communication', 'project scoping', 'remote delivery', 'freelance portfolio development'] },
  { id: 'fiverr', label: 'Fiverr', category: 'Freelance Marketplaces', focus: ['service packaging', 'client communication', 'remote delivery', 'order management', 'quality assurance'] },
  { id: 'freelancer', label: 'Freelancer.com', category: 'Freelance Marketplaces', focus: ['project bidding', 'client communication', 'remote collaboration', 'milestone delivery', 'proposal writing'] },
  { id: 'peopleperhour', label: 'PeoplePerHour', category: 'Freelance Marketplaces', focus: ['proposal writing', 'service packaging', 'client communication', 'remote delivery', 'project management'] },
  { id: 'toptal', label: 'Toptal', category: 'Freelance Marketplaces', focus: ['technical expertise', 'client communication', 'remote delivery', 'problem-solving', 'professional presentation'] },
  { id: 'contra', label: 'Contra', category: 'Freelance Marketplaces', focus: ['independent project management', 'client communication', 'proposal writing', 'remote delivery', 'portfolio development'] },
  { id: 'wellfound', label: 'Wellfound', category: 'Freelance Marketplaces', focus: ['startup roles', 'technical expertise', 'remote collaboration', 'role discovery', 'professional presentation'] },

  { id: 'remote-co', label: 'Remote.co', category: 'Remote Job Boards', focus: ['remote job discovery', 'role filtering', 'application preparation', 'remote collaboration', 'online research'] },
  { id: 'we-work-remotely', label: 'We Work Remotely', category: 'Remote Job Boards', focus: ['remote job discovery', 'role filtering', 'application preparation', 'remote collaboration', 'online research'] },
  { id: 'flexjobs', label: 'FlexJobs', category: 'Remote Job Boards', focus: ['flexible role discovery', 'job screening', 'application preparation', 'remote collaboration', 'online research'] },
  { id: 'remote-ok', label: 'Remote OK', category: 'Remote Job Boards', focus: ['startup role discovery', 'role filtering', 'application preparation', 'remote collaboration', 'online research'] },
  { id: 'himalayas', label: 'Himalayas', category: 'Remote Job Boards', focus: ['remote job discovery', 'time-zone filtering', 'role comparison', 'application preparation', 'online research'] },
  { id: 'jobspresso', label: 'Jobspresso', category: 'Remote Job Boards', focus: ['curated role discovery', 'application preparation', 'remote collaboration', 'online research', 'written communication'] },
  { id: 'working-nomads', label: 'Working Nomads', category: 'Remote Job Boards', focus: ['remote job discovery', 'category filtering', 'application preparation', 'remote collaboration', 'online research'] },
  { id: 'remotive', label: 'Remotive', category: 'Remote Job Boards', focus: ['remote job discovery', 'role comparison', 'application preparation', 'remote collaboration', 'online research'] },
  { id: 'dynamite-jobs', label: 'Dynamite Jobs', category: 'Remote Job Boards', focus: ['startup role discovery', 'application preparation', 'remote collaboration', 'online research', 'written communication'] },
  { id: 'nodesk', label: 'NoDesk', category: 'Remote Job Boards', focus: ['remote job discovery', 'role filtering', 'application preparation', 'remote collaboration', 'online research'] },
  { id: 'jobicy', label: 'Jobicy', category: 'Remote Job Boards', focus: ['remote job discovery', 'role filtering', 'application preparation', 'remote collaboration', 'online research'] },

  { id: 'belay', label: 'Belay', category: 'Virtual Assistance & Operations', focus: ['executive assistance', 'calendar management', 'bookkeeping support', 'client communication', 'remote administration'] },
  { id: 'boldly', label: 'Boldly', category: 'Virtual Assistance & Operations', focus: ['executive assistance', 'project coordination', 'client communication', 'remote administration', 'professional writing'] },
  { id: 'time-etc', label: 'Time Etc', category: 'Virtual Assistance & Operations', focus: ['inbox and calendar management', 'online research', 'task coordination', 'client communication', 'remote administration'] },
  { id: 'zirtual', label: 'Zirtual', category: 'Virtual Assistance & Operations', focus: ['dedicated virtual assistance', 'calendar management', 'travel coordination', 'client communication', 'remote administration'] },
  { id: 'fancy-hands', label: 'Fancy Hands', category: 'Virtual Assistance & Operations', focus: ['task-based virtual assistance', 'scheduling', 'light research', 'client communication', 'remote administration'] },
  { id: 'wing', label: 'Wing', category: 'Virtual Assistance & Operations', focus: ['dedicated virtual assistance', 'task coordination', 'online research', 'client communication', 'remote administration'] },
  { id: 'prialto', label: 'Prialto', category: 'Virtual Assistance & Operations', focus: ['executive assistance', 'calendar management', 'CRM support', 'task coordination', 'client communication'] },
  { id: '24-7-virtual-assistant', label: '24/7 Virtual Assistant', category: 'Virtual Assistance & Operations', focus: ['virtual assistance', 'data entry', 'online research', 'customer support', 'remote administration'] },
  { id: 'liveops', label: 'LiveOps', category: 'Virtual Assistance & Operations', focus: ['remote call handling', 'customer support', 'schedule management', 'written communication', 'service documentation'] },
  { id: 'working-solutions', label: 'Working Solutions', category: 'Virtual Assistance & Operations', focus: ['remote customer support', 'client communication', 'service documentation', 'schedule management', 'problem-solving'] },
  { id: 'arise', label: 'Arise', category: 'Virtual Assistance & Operations', focus: ['remote customer support', 'client communication', 'service documentation', 'schedule management', 'problem-solving'] },
  { id: 'concentrix', label: 'Concentrix', category: 'Virtual Assistance & Operations', focus: ['customer support', 'technical support', 'service documentation', 'remote collaboration', 'problem-solving'] },
  { id: 'foundever', label: 'Foundever', category: 'Virtual Assistance & Operations', focus: ['customer support', 'service documentation', 'remote collaboration', 'written communication', 'problem-solving'] },
  { id: 'ttec', label: 'TTEC', category: 'Virtual Assistance & Operations', focus: ['customer support', 'technical support', 'service documentation', 'remote collaboration', 'problem-solving'] },
  { id: 'other', label: 'Other', category: 'Other', focus: ['remote collaboration', 'written communication', 'online research', 'task ownership'] },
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
