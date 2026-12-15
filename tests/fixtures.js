export function makeTarget(overrides = {}) {
  return {
    platform: 'outlier',
    role: 'ai-response-evaluator',
    customRole: '',
    jobDescription: '',
    ...overrides,
  };
}

export const validPersonal = {
  fullName: 'Jordan Taylor',
  dob: '1990-06-15',
  phone: '+1 (555) 010-0199',
  email: 'jordan@example.com',
  linkedin: 'https://www.linkedin.com/in/jordan-sample',
  location: 'Austin, TX',
  skills: { core: [], technical: [], tools: [] },
  platforms: ['outlier'],
  role: 'ai-response-evaluator',
  customRole: '',
  jobDescription: '',
  background: {
    hasExperience: false,
    experience: [],
    education: null,
    certifications: [],
    projects: [],
  },
  target: makeTarget(),
};

export const experiencedPersonal = {
  ...validPersonal,
  skills: { core: ['Writing', 'Editing'], technical: ['Excel'], tools: ['Google Docs'] },
  background: {
    ...validPersonal.background,
    hasExperience: true,
    experience: [{
      company: 'Northstar Content Services',
      position: 'Content Reviewer',
      startDate: 'Jan 2024',
      endDate: 'Present',
      location: 'Remote',
      responsibilities: ['Reviewed online content for accuracy and relevance'],
      achievements: ['Maintained 98% quality review accuracy'],
    }],
    certifications: [{ name: 'Google Data Analytics', issuer: 'Google', year: '2023' }],
    projects: [],
    education: {
      degree: 'B.A. in English',
      university: 'Example State University',
      location: 'Austin, TX',
      graduationYear: '2024',
      highlights: ['Research methods and academic writing'],
    },
  },
};
