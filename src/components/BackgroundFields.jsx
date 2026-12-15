import { Award, BriefcaseBusiness, FolderKanban, GraduationCap, Plus, Trash2 } from 'lucide-react';

const blankExperience = { company: '', position: '', startDate: '', endDate: '', location: '', responsibilities: [], achievements: [] };
const blankEducation = { degree: '', university: '', location: '', graduationYear: '', highlights: [] };
const blankCertification = { name: '', issuer: '', year: '' };
const blankProject = { name: '', description: '', skills: [] };
const toLines = (value) => value.split(/\n+/).map((item) => item.trim()).filter(Boolean);
const toSkills = (value) => value.split(',').map((item) => item.trim()).filter(Boolean);

function EntryField({ label, value, onChange, placeholder, disabled, wide = false }) {
  return <label className={`background-field ${wide ? 'wide' : ''}`}><span>{label}</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} disabled={disabled} /></label>;
}

function EntryTextarea({ label, value, onChange, placeholder, disabled, rows = 3 }) {
  return <label className="background-field wide"><span>{label}</span><textarea value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} disabled={disabled} rows={rows} /></label>;
}

export default function BackgroundFields({ background, onChange, errors, disabled }) {
  function update(field, value) {
    onChange({ ...background, [field]: value });
  }

  function updateEntry(field, index, key, value) {
    update(field, background[field].map((entry, entryIndex) => entryIndex === index ? { ...entry, [key]: value } : entry));
  }

  function addEntry(field, blank, maximum) {
    if (background[field].length < maximum) update(field, [...background[field], { ...blank }]);
  }

  return (
    <div className="background-panel">
      <div className="skills-panel-intro"><strong>Only include what’s true for you.</strong><p>We’ll use these details exactly as provided. Empty sections are omitted—never invented.</p></div>
      {errors.background && <p className="field-error">{errors.background}</p>}

      <section className="background-section">
        <div className="background-section-heading"><BriefcaseBusiness size={15} /><h3>Work experience</h3><span>OPTIONAL</span></div>
        <label className="experience-toggle"><input type="checkbox" checked={background.hasExperience} onChange={(event) => update('hasExperience', event.target.checked)} disabled={disabled} /><span>I have previous work experience</span></label>
        {!background.hasExperience && <p className="background-empty-note">No problem. Your resume will be entry-level and use your education, projects, and skills instead.</p>}
        {background.hasExperience && <>
          {background.experience.map((job, index) => <div className="background-entry" key={index}>
            <div className="background-entry-header"><strong>Role {index + 1}</strong><button type="button" onClick={() => update('experience', background.experience.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove role ${index + 1}`} disabled={disabled}><Trash2 size={13} /></button></div>
            <div className="background-grid">
              <EntryField label="Company or client" value={job.company} onChange={(value) => updateEntry('experience', index, 'company', value)} placeholder="e.g. Acme Services" disabled={disabled} />
              <EntryField label="Position held" value={job.position} onChange={(value) => updateEntry('experience', index, 'position', value)} placeholder="e.g. Content Reviewer" disabled={disabled} />
              <EntryField label="Start date" value={job.startDate} onChange={(value) => updateEntry('experience', index, 'startDate', value)} placeholder="e.g. Jan 2024" disabled={disabled} />
              <EntryField label="End date" value={job.endDate} onChange={(value) => updateEntry('experience', index, 'endDate', value)} placeholder="e.g. Present" disabled={disabled} />
              <EntryField label="Location (optional)" value={job.location} onChange={(value) => updateEntry('experience', index, 'location', value)} placeholder="e.g. Remote" disabled={disabled} wide />
              <EntryTextarea label="Responsibilities (one per line)" value={job.responsibilities.join('\n')} onChange={(value) => updateEntry('experience', index, 'responsibilities', toLines(value))} placeholder="Reviewed online content for accuracy and relevance" disabled={disabled} />
              <EntryTextarea label="Achievements (one per line, optional)" value={job.achievements.join('\n')} onChange={(value) => updateEntry('experience', index, 'achievements', toLines(value))} placeholder="Improved review consistency across assigned tasks" disabled={disabled} rows={2} />
            </div>
          </div>)}
          <button className="add-entry-button" type="button" onClick={() => addEntry('experience', blankExperience, 4)} disabled={disabled || background.experience.length >= 4}><Plus size={14} />Add work experience</button>
        </>}
      </section>

      <section className="background-section">
        <div className="background-section-heading"><GraduationCap size={15} /><h3>Education</h3><span>OPTIONAL</span></div>
        {background.education ? <div className="background-entry">
          <div className="background-entry-header"><strong>Education</strong><button type="button" onClick={() => update('education', null)} aria-label="Remove education" disabled={disabled}><Trash2 size={13} /></button></div>
          <div className="background-grid">
            <EntryField label="Degree or qualification" value={background.education.degree} onChange={(value) => update('education', { ...background.education, degree: value })} placeholder="e.g. B.A. in English" disabled={disabled} />
            <EntryField label="School or institution" value={background.education.university} onChange={(value) => update('education', { ...background.education, university: value })} placeholder="e.g. State University" disabled={disabled} />
            <EntryField label="Graduation year (optional)" value={background.education.graduationYear} onChange={(value) => update('education', { ...background.education, graduationYear: value })} placeholder="e.g. 2024" disabled={disabled} />
            <EntryField label="Location (optional)" value={background.education.location} onChange={(value) => update('education', { ...background.education, location: value })} placeholder="e.g. Austin, TX" disabled={disabled} />
            <EntryTextarea label="Relevant coursework or highlights (one per line)" value={background.education.highlights.join('\n')} onChange={(value) => update('education', { ...background.education, highlights: toLines(value) })} placeholder="Research methods and academic writing" disabled={disabled} rows={2} />
          </div>
        </div> : <button className="add-entry-button" type="button" onClick={() => update('education', { ...blankEducation })} disabled={disabled}><Plus size={14} />Add education</button>}
      </section>

      <section className="background-section">
        <div className="background-section-heading"><Award size={15} /><h3>Certifications</h3><span>OPTIONAL</span></div>
        {background.certifications.map((certification, index) => <div className="background-entry compact-entry" key={index}>
          <div className="background-entry-header"><strong>Certification {index + 1}</strong><button type="button" onClick={() => update('certifications', background.certifications.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove certification ${index + 1}`} disabled={disabled}><Trash2 size={13} /></button></div>
          <div className="background-grid">
            <EntryField label="Certification name" value={certification.name} onChange={(value) => updateEntry('certifications', index, 'name', value)} placeholder="e.g. Google Data Analytics" disabled={disabled} />
            <EntryField label="Issuer" value={certification.issuer} onChange={(value) => updateEntry('certifications', index, 'issuer', value)} placeholder="e.g. Google" disabled={disabled} />
            <EntryField label="Year (optional)" value={certification.year} onChange={(value) => updateEntry('certifications', index, 'year', value)} placeholder="e.g. 2025" disabled={disabled} />
          </div>
        </div>)}
        <button className="add-entry-button" type="button" onClick={() => addEntry('certifications', blankCertification, 4)} disabled={disabled || background.certifications.length >= 4}><Plus size={14} />Add certification</button>
      </section>

      <section className="background-section">
        <div className="background-section-heading"><FolderKanban size={15} /><h3>Projects</h3><span>OPTIONAL</span></div>
        {background.projects.map((project, index) => <div className="background-entry" key={index}>
          <div className="background-entry-header"><strong>Project {index + 1}</strong><button type="button" onClick={() => update('projects', background.projects.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove project ${index + 1}`} disabled={disabled}><Trash2 size={13} /></button></div>
          <div className="background-grid">
            <EntryField label="Project name" value={project.name} onChange={(value) => updateEntry('projects', index, 'name', value)} placeholder="e.g. Search Quality Research Project" disabled={disabled} wide />
            <EntryTextarea label="What you did and learned" value={project.description} onChange={(value) => updateEntry('projects', index, 'description', value)} placeholder="Compared search results, documented relevance judgments, and checked sources for accuracy." disabled={disabled} />
            <EntryField label="Skills used (comma-separated)" value={project.skills.join(', ')} onChange={(value) => updateEntry('projects', index, 'skills', toSkills(value))} placeholder="Research, fact-checking, Excel" disabled={disabled} wide />
          </div>
        </div>)}
        <button className="add-entry-button" type="button" onClick={() => addEntry('projects', blankProject, 3)} disabled={disabled || background.projects.length >= 3}><Plus size={14} />Add project</button>
      </section>
    </div>
  );
}
