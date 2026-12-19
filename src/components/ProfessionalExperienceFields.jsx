import { BriefcaseBusiness, Check, Plus, Trash2 } from 'lucide-react';

const emptyJob = () => ({
  company: '',
  position: '',
  startDate: '',
  endDate: '',
  location: '',
  responsibilities: [],
  achievements: [],
});

const toLines = (items = []) => items.join('\n');
const fromLines = (value, max) => value
  .split('\n')
  .map(item => item.trim().replace(/^[-•]\s*/, ''))
  .filter(Boolean)
  .slice(0, max);

export default function ProfessionalExperienceFields({ values, onChange, disabled, error }) {
  const background = values.background || { hasExperience: false, experience: [] };
  const jobs = background.experience || [];
  const hasOwnExperience = Boolean(background.hasExperience);

  function updateBackground(next) {
    onChange('background', { ...background, ...next });
  }

  function setExperienceMode(enabled) {
    updateBackground({
      hasExperience: enabled,
      experience: enabled && jobs.length === 0 ? [emptyJob()] : jobs,
    });
  }

  function updateJob(index, field, value) {
    updateBackground({
      hasExperience: true,
      experience: jobs.map((job, jobIndex) => jobIndex === index ? { ...job, [field]: value } : job),
    });
  }

  function addJob() {
    if (jobs.length < 4) updateBackground({ hasExperience: true, experience: [...jobs, emptyJob()] });
  }

  function removeJob(index) {
    const nextJobs = jobs.filter((_, jobIndex) => jobIndex !== index);
    updateBackground({ hasExperience: nextJobs.length > 0, experience: nextJobs });
  }

  return <div className="experience-panel">
    <div className="experience-panel-heading">
      <div className="experience-panel-icon"><BriefcaseBusiness size={18} /></div>
      <div>
        <span className="eyebrow">OPTIONAL · REAL BACKGROUND</span>
        <h3>Professional experience</h3>
        <p>Add your actual work history for a resume grounded in your own career.</p>
      </div>
    </div>

    <label className={`experience-mode-card ${hasOwnExperience ? 'selected' : ''}`}>
      <input
        type="checkbox"
        checked={hasOwnExperience}
        onChange={event => setExperienceMode(event.target.checked)}
        disabled={disabled}
      />
      <span className="experience-mode-check">{hasOwnExperience && <Check size={13} />}</span>
      <span>
        <strong>Use my real professional experience</strong>
        <small>{hasOwnExperience ? 'Your entries will replace the auto-generated fictional work history.' : 'Keep this off to use the clearly labeled fictional example background.'}</small>
      </span>
    </label>

    {!hasOwnExperience && <div className="experience-guidance">
      <span>Tip</span>
      <p>You can include employment, freelance work, internships, contract work, or meaningful volunteer roles—only details you can stand behind.</p>
    </div>}

    {hasOwnExperience && <div className="experience-editor">
      <div className="experience-editor-topline">
        <p><strong>{jobs.length}</strong> of 4 roles added</p>
        {jobs.length < 4 && <button className="add-experience-button" type="button" onClick={addJob} disabled={disabled}><Plus size={15} /> Add another role</button>}
      </div>

      {jobs.map((job, index) => <article className="experience-entry" key={`experience-${index}`}>
        <div className="experience-entry-heading">
          <span className="experience-entry-number">{String(index + 1).padStart(2, '0')}</span>
          <div><strong>{job.position || 'Untitled role'}</strong><small>{job.company || 'Add employer or client'}</small></div>
          <button className="remove-experience-button" type="button" onClick={() => removeJob(index)} disabled={disabled} aria-label={`Remove experience entry ${index + 1}`}><Trash2 size={15} /></button>
        </div>

        <div className="experience-field-grid">
          <label className="form-field"><span>Employer or client <em>REQUIRED</em></span><input value={job.company} onChange={event => updateJob(index, 'company', event.target.value)} placeholder="e.g. Acme Media or Self-employed" maxLength={100} disabled={disabled} /></label>
          <label className="form-field"><span>Job title <em>REQUIRED</em></span><input value={job.position} onChange={event => updateJob(index, 'position', event.target.value)} placeholder="e.g. Content Reviewer" maxLength={100} disabled={disabled} /></label>
          <label className="form-field"><span>Start date</span><input value={job.startDate} onChange={event => updateJob(index, 'startDate', event.target.value)} placeholder="e.g. Mar 2023" maxLength={30} disabled={disabled} /></label>
          <label className="form-field"><span>End date</span><input value={job.endDate} onChange={event => updateJob(index, 'endDate', event.target.value)} placeholder="e.g. Present" maxLength={30} disabled={disabled} /></label>
        </div>
        <label className="form-field"><span>Location <em>OPTIONAL</em></span><input value={job.location} onChange={event => updateJob(index, 'location', event.target.value)} placeholder="e.g. Remote · Nairobi, Kenya" maxLength={100} disabled={disabled} /></label>
        <div className="experience-writing-grid">
          <label className="form-field"><span>Key responsibilities <em>ONE PER LINE · UP TO 6</em></span><textarea value={toLines(job.responsibilities)} onChange={event => updateJob(index, 'responsibilities', fromLines(event.target.value, 6))} placeholder={'Reviewed content against quality guidelines\nRecorded clear evidence-based feedback\nEscalated ambiguous cases for review'} rows={4} maxLength={2400} disabled={disabled} /></label>
          <label className="form-field"><span>Achievements <em>ONE PER LINE · UP TO 4</em></span><textarea value={toLines(job.achievements)} onChange={event => updateJob(index, 'achievements', fromLines(event.target.value, 4))} placeholder={'Improved quality score from 92% to 97%\nCompleted weekly review queue ahead of schedule'} rows={4} maxLength={1200} disabled={disabled} /></label>
        </div>
      </article>)}
      {error && <p className="field-error experience-error" role="alert">{error}</p>}
      <p className="experience-disclosure">We tailor the wording and skills to your selected role, but we do not invent qualifications when you use your own experience.</p>
    </div>}
  </div>;
}
