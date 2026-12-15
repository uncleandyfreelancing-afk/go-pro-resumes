import { useEffect, useState } from 'react';
import { ArrowRight, BriefcaseBusiness, CalendarDays, Code2, Linkedin, LockKeyhole, Mail, MapPin, Phone, Plus, Sparkles, UserRound, Wrench, X } from 'lucide-react';
import ApplicationFields from './ApplicationFields.jsx';
import BackgroundFields from './BackgroundFields.jsx';

export const emptyForm = {
  fullName: '', dob: '', phone: '', email: '', linkedin: '', location: '',
  skills: { core: [], technical: [], tools: [] },
  platforms: [], role: 'ai-trainer', customRole: '', jobDescription: '',
  background: { hasExperience: false, experience: [], education: null, certifications: [], projects: [] },
};

function validate(values) {
  const errors = {};
  if (values.fullName.trim().length < 2) errors.fullName = 'Enter your full name.';
  if (!values.dob) {
    errors.dob = 'Select your date of birth.';
  } else {
    const birth = new Date(`${values.dob}T00:00:00`);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    if (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) age -= 1;
    if (Number.isNaN(birth.getTime()) || age < 16 || age > 100) errors.dob = 'Enter a valid date (ages 16–100).';
  }
  const digits = values.phone.replace(/\D/g, '');
  if (!(digits.length === 10 || (digits.length === 11 && digits.startsWith('1')))) errors.phone = 'Enter a valid 10-digit US phone number.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (values.linkedin.trim()) {
    try {
      const url = new URL(values.linkedin.startsWith('http') ? values.linkedin : `https://${values.linkedin}`);
      if (url.protocol !== 'https:' || !/(^|\.)linkedin\.com$/i.test(url.hostname) || !/^\/(in|pub|company)\//i.test(url.pathname)) throw new Error();
    } catch {
      errors.linkedin = 'Enter a valid LinkedIn profile URL.';
    }
  }
  if (!values.platforms?.length) errors.platforms = 'Select at least one remote work platform.';
  if (values.role === 'other' && values.customRole.trim().length < 2) errors.customRole = 'Enter the remote role you are targeting.';
  const background = values.background || emptyForm.background;
  if (background.hasExperience && background.experience.length === 0) errors.background = 'Add a work entry or switch to no previous experience.';
  if (background.experience.some((job) => !job.company.trim() || !job.position.trim())) errors.background = 'Complete the company and position for each work entry.';
  if (background.education && (!background.education.degree.trim() || !background.education.university.trim())) errors.background = 'Complete both the degree and institution, or remove education.';
  if (background.certifications.some((certification) => !certification.name.trim() || !certification.issuer.trim())) errors.background = 'Complete the name and issuer for each certification.';
  if (background.projects.some((project) => !project.name.trim() || project.description.trim().length < 10)) errors.background = 'Complete each project name and description.';
  return errors;
}

function Field({ id, label, icon: Icon, error, hint, className = '', ...inputProps }) {
  return (
    <div className={`form-field ${className} ${error ? 'has-error' : ''}`}>
      <div className="field-label-row">
        <label htmlFor={id}>{label}</label>
        {hint && <span>{hint}</span>}
      </div>
      <div className="input-wrap">
        <Icon size={17} aria-hidden="true" />
        <input id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...inputProps} />
      </div>
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

function SkillInput({ id, label, icon: Icon, placeholder, skills, onChange, disabled }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  function addSkills() {
    const additions = text.split(',').map((skill) => skill.trim()).filter(Boolean);
    if (!additions.length) return;
    if (additions.some((skill) => skill.length > 50)) {
      setError('Skills must be 50 characters or fewer.');
      return;
    }
    const existing = new Set(skills.map((skill) => skill.toLowerCase()));
    const unique = additions.filter((skill) => !existing.has(skill.toLowerCase()));
    if (skills.length + unique.length > 12) {
      setError('Add no more than 12 skills per category.');
      return;
    }
    onChange([...skills, ...unique]);
    setText('');
    setError(unique.length < additions.length ? 'Duplicate skills were skipped.' : '');
  }

  return (
    <div className="skill-group">
      <div className="field-label-row">
        <label htmlFor={id}><Icon size={14} />{label}</label>
        <span>{skills.length}/12</span>
      </div>
      <div className="skill-input-row">
        <input
          id={id}
          value={text}
          onChange={(event) => { setText(event.target.value); setError(''); }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ',') {
              event.preventDefault();
              addSkills();
            }
          }}
          onBlur={addSkills}
          placeholder={placeholder}
          disabled={disabled}
        />
        <button type="button" onClick={addSkills} disabled={disabled || !text.trim()} aria-label={`Add ${label.toLowerCase()}`}><Plus size={15} />Add</button>
      </div>
      <p className="skill-input-hint">Press Enter or use commas to add several.</p>
      {error && <p className="field-error">{error}</p>}
      {skills.length > 0 && <div className="skill-chips" aria-label={`${label} added`}>
        {skills.map((skill) => <span className="skill-chip" key={skill}>{skill}<button type="button" onClick={() => onChange(skills.filter((item) => item !== skill))} aria-label={`Remove ${skill}`} disabled={disabled}><X size={11} /></button></span>)}
      </div>}
    </div>
  );
}

export default function PersonalForm({ values, onChange, onSubmit, loading, serverErrors }) {
  const [localErrors, setLocalErrors] = useState({});
  const [activeTab, setActiveTab] = useState('personal');
  const errors = { ...localErrors, ...serverErrors };
  const skills = { core: [], technical: [], tools: [], ...values.skills };
  const background = { ...emptyForm.background, ...values.background };
  const applicationValues = { ...values, platforms: values.platforms || [], role: values.role || 'ai-trainer', customRole: values.customRole || '', jobDescription: values.jobDescription || '' };
  const skillCount = Object.values(skills).reduce((total, list) => total + list.length, 0);

  useEffect(() => {
    if (serverErrors.skills) setActiveTab('skills');
    if (serverErrors.platforms || serverErrors.customRole || serverErrors.jobDescription) setActiveTab('application');
    if (serverErrors.background) setActiveTab('background');
  }, [serverErrors]);

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values);
    setLocalErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      if (nextErrors.background) setActiveTab('background');
      else if (nextErrors.platforms || nextErrors.customRole) setActiveTab('application');
      else setActiveTab('personal');
      return;
    }
    await onSubmit();
  }

  function update(event) {
    onChange({ ...values, [event.target.name]: event.target.value });
    if (localErrors[event.target.name]) setLocalErrors({ ...localErrors, [event.target.name]: undefined });
  }

  function updateSkills(category, nextSkills) {
    onChange({ ...values, skills: { ...skills, [category]: nextSkills } });
  }

  function updateApplication(field, value) {
    onChange({ ...values, [field]: value });
  }

  function updateBackground(nextBackground) {
    onChange({ ...values, background: nextBackground });
  }

  return (
    <form className="personal-form-card" onSubmit={handleSubmit} noValidate>
      <div className="form-card-heading">
        <div className="form-icon"><Sparkles size={20} /></div>
        <div>
          <span className="eyebrow">START WITH THE ESSENTIALS</span>
          <h2>Tell us about you.</h2>
          <p>Your details. Your target platforms. No invented history.</p>
        </div>
      </div>

      <div className="form-tabs" role="tablist" aria-label="Resume input sections">
        <button id="personal-tab" type="button" role="tab" aria-selected={activeTab === 'personal'} aria-controls="personal-panel" className={activeTab === 'personal' ? 'active' : ''} onClick={() => setActiveTab('personal')}>Personal</button>
        <button id="application-tab" type="button" role="tab" aria-selected={activeTab === 'application'} aria-controls="application-panel" className={activeTab === 'application' ? 'active' : ''} onClick={() => setActiveTab('application')}>Application{applicationValues.platforms.length > 0 && <span className="skill-tab-count">{applicationValues.platforms.length}</span>}</button>
        <button id="background-tab" type="button" role="tab" aria-selected={activeTab === 'background'} aria-controls="background-panel" className={activeTab === 'background' ? 'active' : ''} onClick={() => setActiveTab('background')}>Background</button>
        <button id="skills-tab" type="button" role="tab" aria-selected={activeTab === 'skills'} aria-controls="skills-panel" className={activeTab === 'skills' ? 'active' : ''} onClick={() => setActiveTab('skills')}>Skills{skillCount > 0 && <span className="skill-tab-count">{skillCount}</span>}</button>
      </div>

      {activeTab === 'personal' && <div id="personal-panel" role="tabpanel" aria-labelledby="personal-tab">
        <div className="form-fields">
          <Field id="fullName" label="Full name" icon={UserRound} value={values.fullName} onChange={update} placeholder="e.g. Jordan Taylor" autoComplete="name" error={errors.fullName} disabled={loading} />
          <div className="form-row">
            <Field id="dob" label="Date of birth" icon={CalendarDays} type="date" value={values.dob} onChange={update} autoComplete="bday" error={errors.dob} disabled={loading} max={new Date().toISOString().slice(0, 10)} />
            <Field id="phone" label="Phone number" icon={Phone} type="tel" value={values.phone} onChange={update} placeholder="(555) 010-0199" autoComplete="tel" error={errors.phone} disabled={loading} />
          </div>
          <Field id="email" label="Email address" icon={Mail} type="email" value={values.email} onChange={update} placeholder="you@example.com" autoComplete="email" error={errors.email} disabled={loading} />
          <Field id="linkedin" label="LinkedIn profile" icon={Linkedin} type="url" value={values.linkedin} onChange={update} placeholder="https://www.linkedin.com/in/yourname" autoComplete="url" hint="OPTIONAL" error={errors.linkedin} disabled={loading} />
          <Field id="location" label="Location" icon={MapPin} value={values.location || ''} onChange={update} placeholder="e.g. Austin, TX or Remote" hint="OPTIONAL" error={errors.location} disabled={loading} />
        </div>
        <p className="dob-note">Your birth date is never shown on the resume.</p>
      </div>}

      {activeTab === 'application' && <div id="application-panel" role="tabpanel" aria-labelledby="application-tab" className="application-panel">
        <ApplicationFields values={applicationValues} onChange={updateApplication} errors={errors} disabled={loading} />
      </div>}

      {activeTab === 'background' && <div id="background-panel" role="tabpanel" aria-labelledby="background-tab" className="background-panel">
        <BackgroundFields background={background} onChange={updateBackground} errors={errors} disabled={loading} />
      </div>}

      {activeTab === 'skills' && <div id="skills-panel" role="tabpanel" aria-labelledby="skills-tab" className="skills-panel">
        <div className="skills-panel-intro"><strong>Make the sample more relevant.</strong><p>Add skills you want included. They’ll be labeled as user-provided and preserved when you regenerate.</p></div>
        <SkillInput id="core-skills" label="Core skills" icon={BriefcaseBusiness} placeholder="e.g. Project management" skills={skills.core} onChange={(next) => updateSkills('core', next)} disabled={loading} />
        <SkillInput id="technical-skills" label="Technical skills" icon={Code2} placeholder="e.g. React, SQL, Excel" skills={skills.technical} onChange={(next) => updateSkills('technical', next)} disabled={loading} />
        <SkillInput id="tool-skills" label="Tools & platforms" icon={Wrench} placeholder="e.g. Figma, Salesforce" skills={skills.tools} onChange={(next) => updateSkills('tools', next)} disabled={loading} />
        {errors.skills && <p className="field-error">{errors.skills}</p>}
        <p className="skills-optional-note">Optional. Leave these blank for a fully generated skills section.</p>
      </div>}

      {errors.form && <div className="form-error-banner" role="alert">{errors.form}</div>}
      <button className="generate-button" type="submit" disabled={loading}>
        {loading ? <span className="spinner" /> : <Sparkles size={18} />}
        <span>{loading ? 'Creating your sample…' : 'Generate Resume'}</span>
        {!loading && <ArrowRight size={18} />}
      </button>
      <div className="form-privacy"><LockKeyhole size={13} /><span>Encrypted at rest. Automatically deleted after 24 hours.</span></div>
    </form>
  );
}
