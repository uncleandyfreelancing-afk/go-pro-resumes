export const sampleResume = {
  id: 'sample',
  generationMode: 'builtin',
  template: 'modern',
  personal: {
    fullName: 'Alex Morgan',
    dob: '1991-05-18',
    phone: '+1 (555) 010-2847',
    email: 'alex.morgan@example.com',
    linkedin: 'https://www.linkedin.com/in/alex-morgan-sample',
  },
  profile: {
    professionId: 'data-analyst',
    title: 'Data Analyst',
    location: { city: 'Denver', state: 'Colorado', stateCode: 'CO' },
    summary: 'Curious data analyst with 6+ years of experience transforming raw operational data into trustworthy decisions. Combines KPI development, data storytelling, and SQL to deliver meaningful results. Known for bringing structure, curiosity, and follow-through to every challenge.',
    experience: [
      {
        company: 'Northbeam Systems', position: 'Senior Data Analyst', startDate: 'Mar 2024', endDate: 'Present', location: 'Denver, CO',
        responsibilities: ['Built executive dashboards with documented metric definitions and clear ownership.', 'Partnered with operations and product teams to frame measurable analyses.', 'Designed experiment readouts with clear assumptions and practical recommendations.'],
        achievement: 'Automated weekly reporting and saved approximately 25 staff hours per month.',
      },
      {
        company: 'Cedarstone Consulting', position: 'Data Analyst', startDate: 'Jun 2021', endDate: 'Feb 2024', location: 'Boulder, CO',
        responsibilities: ['Performed cohort, funnel, and trend analyses to identify growth opportunities.', 'Investigated data-quality issues and coordinated fixes with engineering partners.', 'Presented concise findings to technical and non-technical audiences.'],
        achievement: 'Standardized 28 core metrics across finance and operations reporting.',
      },
      {
        company: 'Harbor & Finch', position: 'Data Analyst I', startDate: 'Aug 2019', endDate: 'May 2021', location: 'Chicago, IL',
        responsibilities: ['Queried and validated datasets to answer recurring business questions.', 'Automated recurring analysis using reproducible notebooks and scheduled queries.', 'Maintained analysis documentation and a searchable decision log.'],
        achievement: 'Improved dashboard load times by 55% through model and query optimization.',
      },
    ],
    achievements: ['Uncovered a fulfillment bottleneck associated with a 16% reduction in late orders.', 'Built a retention dashboard adopted by four functional teams.', 'Identified $180K in potential annual savings through route-level analysis.'],
    education: {
      degree: 'B.S. in Statistics', university: 'University of Colorado Denver', location: 'Denver, CO', graduationYear: 2019,
      highlights: ['Relevant coursework: Statistical Modeling, SQL, Data Visualization', 'Senior capstone project with community partner'],
    },
    skills: {
      core: ['Data Analysis', 'Statistical Analysis', 'Data Storytelling', 'Experiment Design', 'KPI Development', 'Data Quality'],
      technical: ['SQL', 'Python', 'R', 'Power BI', 'Tableau', 'Snowflake'],
      tools: ['Jupyter', 'pandas', 'Git', 'Looker', 'BigQuery', 'Jira'],
    },
    certifications: [
      { name: 'Microsoft Certified: Power BI Data Analyst Associate', issuer: 'Microsoft', year: 2024 },
      { name: 'Tableau Certified Data Analyst', issuer: 'Tableau', year: 2022 },
    ],
  },
};

export const templates = [
  { id: 'modern', name: 'Modern Professional', description: 'Polished and versatile', color: '#5b54e8' },
  { id: 'corporate', name: 'Corporate', description: 'Structured and established', color: '#174a7c' },
  { id: 'minimalist', name: 'Minimalist', description: 'Clean and understated', color: '#343434' },
  { id: 'executive', name: 'Executive', description: 'Refined and authoritative', color: '#8b6b3d' },
  { id: 'technical', name: 'Technical', description: 'Precise and skill-forward', color: '#087f8c' },
  { id: 'creative', name: 'Creative', description: 'Distinctive and expressive', color: '#7b4ab5' },
];
