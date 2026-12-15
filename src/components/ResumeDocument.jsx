import { forwardRef } from 'react';
import { Mail, Phone, Linkedin, MapPin, FlaskConical } from 'lucide-react';

const ResumeDocument = forwardRef(function ResumeDocument({ resume, template = 'modern' }, ref) {
  const { personal, profile } = resume;
  const linkedinLabel = personal.linkedin?.replace(/^https?:\/\/(www\.)?/, '');
  const userSkills = { core: [], technical: [], tools: [], ...personal.skills };
  const hasUserSkills = Object.values(userSkills).some((list) => list.length > 0);

  return (
    <article ref={ref} className={`resume-document resume-${template}`} aria-label={`Fictional resume sample for ${personal.fullName}`}>
      <div className="resume-sample-banner">
        <FlaskConical size={12} strokeWidth={2.2} />
        <strong>FICTIONAL SAMPLE</strong>
        <span>{hasUserSkills ? 'Generated details unverified; your skills are labeled' : 'Generated career details are not verified'}</span>
      </div>

      <header className="resume-header">
        <div className="resume-name-row">
          <h1>{personal.fullName}</h1>
          <span className="resume-sample-tag">SAMPLE</span>
        </div>
        <p className="resume-profession">{profile.title}</p>
        <div className="resume-contact">
          <span><Phone size={11} />{personal.phone}</span>
          <span><Mail size={11} />{personal.email}</span>
          {linkedinLabel && <span><Linkedin size={11} />{linkedinLabel}</span>}
          <span><MapPin size={11} />{profile.location.city}, {profile.location.state} <em>(sample)</em></span>
        </div>
      </header>

      <main className="resume-main">
        <section className="resume-section">
          <h2>Professional Summary</h2>
          <p className="resume-summary">{profile.summary}</p>
        </section>

        <section className="resume-section">
          <h2>Career Highlights</h2>
          <ul className="resume-list resume-highlights">
            {profile.achievements.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
          </ul>
        </section>

        <section className="resume-section">
          <h2>Professional Experience</h2>
          <div className="resume-jobs">
            {profile.experience.map((job, index) => (
              <div className="resume-job" key={`${job.company}-${job.startDate}-${index}`}>
                <div className="resume-job-heading">
                  <div>
                    <h3>{job.position}</h3>
                    <p className="resume-company">{job.company}<span>•</span><span className="resume-job-location">{job.location}</span></p>
                  </div>
                  <p className="resume-dates">{job.startDate} — {job.endDate}</p>
                </div>
                <ul className="resume-list">
                  {job.responsibilities.map((item, itemIndex) => <li key={`${item}-${itemIndex}`}>{item}</li>)}
                  <li className="resume-achievement"><strong>Key achievement:</strong> {job.achievement}</li>
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="resume-section">
          <h2>Education</h2>
          <div className="resume-education-heading">
            <div>
              <h3>{profile.education.degree}</h3>
              <p className="resume-company">{profile.education.university}<span>•</span>{profile.education.location}</p>
            </div>
            <p className="resume-dates">{profile.education.graduationYear}</p>
          </div>
          <ul className="resume-list resume-education-list">
            {profile.education.highlights.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
          </ul>
        </section>

        {hasUserSkills && <section className="resume-section resume-user-skills">
          <h2>User-Provided Skills</h2>
          <div className="resume-skills">
            {userSkills.core.length > 0 && <div><h3>Core skills</h3><p>{userSkills.core.join('  •  ')}</p></div>}
            {userSkills.technical.length > 0 && <div><h3>Technical</h3><p>{userSkills.technical.join('  •  ')}</p></div>}
            {userSkills.tools.length > 0 && <div><h3>Tools</h3><p>{userSkills.tools.join('  •  ')}</p></div>}
          </div>
        </section>}

        <section className="resume-section">
          <h2>Skills & Technical Expertise</h2>
          <div className="resume-skills">
            <div><h3>Core skills</h3><p>{profile.skills.core.join('  •  ')}</p></div>
            <div><h3>Technical</h3><p>{profile.skills.technical.join('  •  ')}</p></div>
            <div><h3>Tools</h3><p>{profile.skills.tools.join('  •  ')}</p></div>
          </div>
        </section>

        <section className="resume-section">
          <h2>Certifications</h2>
          <div className="resume-certifications">
            {profile.certifications.map((certification, index) => (
              <div key={`${certification.name}-${index}`}>
                <h3>{certification.name}</h3>
                <p>{certification.issuer}</p>
                <span>{certification.year}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="resume-footer">
        <span>{resume.id === 'sample' ? 'Fully fictional example. All contact and career details are invented.' : 'Fictional sample. Contact details and any “User-Provided Skills” came from your form; other career content is generated and unverified.'}</span>
        <span>US LETTER</span>
      </footer>
    </article>
  );
});

export default ResumeDocument;
