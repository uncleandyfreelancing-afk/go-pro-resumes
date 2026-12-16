import { forwardRef } from 'react';
import { Mail, Phone, Linkedin, MapPin, FlaskConical } from 'lucide-react';
import { platformLabel, roleLabel } from '../platforms.js';

const ResumeDocument = forwardRef(function ResumeDocument({ resume, template = 'modern' }, ref) {
  const { personal, profile } = resume;
  const linkedinLabel = personal.linkedin?.replace(/^https?:\/\/(www\.)?/, '');
  const userSkills = { core: [], technical: [], tools: [], ...personal.skills };
  const hasUserSkills = Object.values(userSkills).some((list) => list.length > 0);
  const target = personal.target;
  const locationLabel = typeof profile.location === 'string' ? profile.location : profile.location ? `${profile.location.city}, ${profile.location.state}` : '';
  const projects = profile.projects || [];
  const hasGeneratedSkills = Object.values(profile.skills).some((list) => list.length > 0);
  const isGeneratedSample = resume.id === 'sample' || profile.generatedBackground;

  return (
    <article ref={ref} className={`resume-document resume-${template}`} aria-label={`${resume.id === 'sample' ? 'Fictional resume illustration' : 'Tailored resume draft'} for ${personal.fullName}`}>
      {resume.id === 'sample' && <div className="resume-sample-banner">
        <FlaskConical size={12} strokeWidth={2.2} />
        <strong>{isGeneratedSample ? 'FICTIONAL BACKGROUND' : 'TAILORED DRAFT'}</strong>
        <span>{isGeneratedSample ? 'Fictional background generated for illustration' : 'Platform targeting is not employment history'}</span>
      </div>}

      <header className="resume-header">
        <div className="resume-name-row">
          <h1>{personal.fullName}</h1>
          {resume.id === 'sample' && <span className="resume-sample-tag">SAMPLE</span>}
        </div>
        <p className="resume-profession">{profile.title}</p>
        {target && <p className="resume-target">Target opportunity: {platformLabel(target.platform)} • {roleLabel(target)}</p>}
        <div className="resume-contact">
          <span><Phone size={11} />{personal.phone}</span>
          <span><Mail size={11} />{personal.email}</span>
          {linkedinLabel && <span><Linkedin size={11} />{linkedinLabel}</span>}
          {locationLabel && <span><MapPin size={11} />{locationLabel}{resume.id === 'sample' && <em>(sample)</em>}</span>}
        </div>
      </header>

      <main className="resume-main">
        <section className="resume-section">
          <h2>Professional Summary</h2>
          <p className="resume-summary">{profile.summary}</p>
        </section>

        {profile.achievements.length > 0 && <section className="resume-section">
          <h2>Career Highlights</h2>
          <ul className="resume-list resume-highlights">
            {profile.achievements.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
          </ul>
        </section>}

        {profile.experience.length > 0 && <section className="resume-section">
          <h2>Professional Experience</h2>
          <div className="resume-jobs">
            {profile.experience.map((job, index) => {
              const jobAchievements = job.achievements || (job.achievement ? [job.achievement] : []);
              const period = [job.startDate, job.endDate].filter(Boolean).join(' — ');
              return <div className="resume-job" key={`${job.company}-${job.startDate}-${index}`}>
                <div className="resume-job-heading">
                  <div>
                    <h3>{job.position}</h3>
                    <p className="resume-company">{job.company}{job.location && <><span>•</span><span className="resume-job-location">{job.location}</span></>}</p>
                  </div>
                  {period && <p className="resume-dates">{period}</p>}
                </div>
                <ul className="resume-list">
                  {job.responsibilities.map((item, itemIndex) => <li key={`${item}-${itemIndex}`}>{item}</li>)}
                  {jobAchievements.map((item, itemIndex) => <li className="resume-achievement" key={`${item}-${itemIndex}`}><strong>Key achievement:</strong> {item}</li>)}
                </ul>
              </div>;
            })}
          </div>
        </section>}

        {profile.education && <section className="resume-section">
          <h2>Education</h2>
          <div className="resume-education-heading">
            <div>
              <h3>{profile.education.degree}</h3>
              <p className="resume-company">{profile.education.university}{profile.education.location && <><span>•</span>{profile.education.location}</>}</p>
            </div>
            {profile.education.graduationYear && <p className="resume-dates">{profile.education.graduationYear}</p>}
          </div>
          <ul className="resume-list resume-education-list">
            {profile.education.highlights.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
          </ul>
        </section>}

        {projects.length > 0 && <section className="resume-section">
          <h2>Projects</h2>
          <div className="resume-projects">
            {projects.map((project, index) => <div className="resume-project" key={`${project.name}-${index}`}>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              {project.skills.length > 0 && <span>Skills: {project.skills.join('  •  ')}</span>}
            </div>)}
          </div>
        </section>}

        {hasUserSkills && <section className="resume-section resume-user-skills">
          <h2>User-Provided Skills</h2>
          <div className="resume-skills">
            {userSkills.core.length > 0 && <div><h3>Core skills</h3><p>{userSkills.core.join('  •  ')}</p></div>}
            {userSkills.technical.length > 0 && <div><h3>Technical</h3><p>{userSkills.technical.join('  •  ')}</p></div>}
            {userSkills.tools.length > 0 && <div><h3>Tools</h3><p>{userSkills.tools.join('  •  ')}</p></div>}
          </div>
        </section>}

        {hasGeneratedSkills && <section className="resume-section">
          <h2>Role-Relevant Competencies</h2>
          <div className="resume-skills">
            {profile.skills.core.length > 0 && <div><h3>Core skills</h3><p>{profile.skills.core.join('  •  ')}</p></div>}
            {profile.skills.technical.length > 0 && <div><h3>Technical</h3><p>{profile.skills.technical.join('  •  ')}</p></div>}
            {profile.skills.tools.length > 0 && <div><h3>Tools</h3><p>{profile.skills.tools.join('  •  ')}</p></div>}
          </div>
        </section>}

        {profile.certifications.length > 0 && <section className="resume-section">
          <h2>Certifications</h2>
          <div className="resume-certifications">
            {profile.certifications.map((certification, index) => (
              <div key={`${certification.name}-${index}`}>
                <h3>{certification.name}</h3>
                <p>{certification.issuer}</p>
                {certification.year && <span>{certification.year}</span>}
              </div>
            ))}
          </div>
        </section>}
      </main>

      <footer className="resume-footer">
        <span>{resume.id === 'sample' ? 'Fully fictional example. All contact and career details are invented.' : isGeneratedSample ? 'Fictional background and competencies generated for illustration; contact details came from your form.' : 'Tailored draft. User-provided background only; platform targeting does not imply employment or qualifications.'}</span>
        <span>US LETTER</span>
      </footer>
    </article>
  );
});

export default ResumeDocument;
