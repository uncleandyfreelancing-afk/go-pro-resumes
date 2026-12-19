import { useEffect, useState } from 'react';
import { BriefcaseBusiness, CalendarDays, Linkedin, Mail, MapPin, Phone, UserRound } from 'lucide-react';
import ApplicationFields from './ApplicationFields.jsx';
import ProfessionalExperienceFields from './ProfessionalExperienceFields.jsx';
import { PRICE_PER_RESUME } from '../pricing.js';
export const emptyForm = {
  fullName: '',
  dob: '',
  phone: '',
  email: '',
  linkedin: '',
  location: '',
  skills: {
    core: [],
    technical: [],
    tools: []
  },
  platforms: [],
  role: 'ai-trainer',
  customRole: '',
  jobDescription: '',
  background: {
    hasExperience: false,
    experience: [],
    education: null,
    certifications: [],
    projects: []
  }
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
    if (now.getMonth() < birth.getMonth() || now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate()) age -= 1;
    if (Number.isNaN(birth.getTime()) || age < 16 || age > 100) errors.dob = 'Enter a valid date (ages 16–100).';
  }
  const resumePhoneDigits = values.phone.replace(/\D/g, '');
  if (!/^[+\d\s().-]+$/.test(values.phone) || resumePhoneDigits.length < 7 || resumePhoneDigits.length > 15) errors.phone = 'Enter a valid contact number to display on your resume.';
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
  if (values.background?.hasExperience) {
    const jobs = values.background.experience || [];
    if (!jobs.length || jobs.some(job => job.company.trim().length < 2 || job.position.trim().length < 2)) {
      errors.background = 'Add an employer or client and job title for every professional experience entry.';
    }
  }
  return errors;
}
function Field({
  id,
  label,
  icon: Icon,
  error,
  hint,
  className = '',
  ...inputProps
}) {
  return <div className={`form-field ${className} ${error ? 'has-error' : ''}`}>
      <div className="field-label-row">
        <label htmlFor={id}>{label}</label>
        {hint && <span>{hint}</span>}
      </div>
      <div className="input-wrap">
        <Icon size={17} aria-hidden="true" />
        <input id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...inputProps} />
      </div>
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>;
}
export default function PersonalForm({
  values,
  onChange,
  onSubmit,
  loading,
  serverErrors
}) {
  const [localErrors, setLocalErrors] = useState({});
  const [activeTab, setActiveTab] = useState('personal');
  const errors = {
    ...localErrors,
    ...serverErrors
  };
  const applicationValues = {
    ...values,
    platforms: values.platforms || [],
    role: values.role || 'ai-trainer',
    customRole: values.customRole || '',
    jobDescription: values.jobDescription || ''
  };
  useEffect(() => {
    if (serverErrors.background) setActiveTab('experience');
    else if (serverErrors.platforms || serverErrors.customRole || serverErrors.jobDescription) setActiveTab('application');
  }, [serverErrors]);
  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values);
    setLocalErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      if (nextErrors.background) setActiveTab('experience');
      else if (nextErrors.platforms || nextErrors.customRole) setActiveTab('application');
      else setActiveTab('personal');
      return;
    }
    await onSubmit();
  }
  function update(event) {
    onChange({
      ...values,
      [event.target.name]: event.target.value
    });
    if (localErrors[event.target.name]) setLocalErrors({
      ...localErrors,
      [event.target.name]: undefined
    });
  }
  function updateApplication(field, value) {
    onChange({
      ...values,
      [field]: value
    });
  }
  return <form className="personal-form-card" onSubmit={handleSubmit} noValidate>
      <div className="form-card-heading">
        <div className="form-icon"></div>
        <div>
          <span className="eyebrow">START WITH THE ESSENTIALS</span>
          <h2>Tell us about you.</h2>
          <p>{PRICE_PER_RESUME === 0 ? 'Free test mode is on. Use your real details to review the resume.' : `Your details and target platforms. Pay KSh ${PRICE_PER_RESUME} per resume to generate.`}</p>
        </div>
      </div>

      <div className="form-tabs" role="tablist" aria-label="Resume input sections">
        <button id="personal-tab" type="button" role="tab" aria-selected={activeTab === 'personal'} aria-controls="personal-panel" className={activeTab === 'personal' ? 'active' : ''} onClick={() => setActiveTab('personal')}>Personal</button>
        <button id="application-tab" type="button" role="tab" aria-selected={activeTab === 'application'} aria-controls="application-panel" className={activeTab === 'application' ? 'active' : ''} onClick={() => setActiveTab('application')}>Application{applicationValues.platforms.length > 0 && <span className="skill-tab-count">{applicationValues.platforms.length}</span>}</button>
        <button id="experience-tab" type="button" role="tab" aria-selected={activeTab === 'experience'} aria-controls="experience-panel" className={activeTab === 'experience' ? 'active' : ''} onClick={() => setActiveTab('experience')}><BriefcaseBusiness size={13} />Experience{values.background?.hasExperience && <span className="skill-tab-count">{values.background.experience?.length || 0}</span>}</button>
      </div>

      {activeTab === 'personal' && <div id="personal-panel" role="tabpanel" aria-labelledby="personal-tab">
        <div className="form-fields">
          <Field id="fullName" label="Full name" icon={UserRound} value={values.fullName} onChange={update} placeholder="e.g. Jordan Taylor" autoComplete="name" error={errors.fullName} disabled={loading} />
          <div className="form-row">
            <Field id="dob" label="Date of birth" icon={CalendarDays} type="date" value={values.dob} onChange={update} autoComplete="bday" error={errors.dob} disabled={loading} max={new Date().toISOString().slice(0, 10)} />
            <Field id="phone" label="Resume contact number" icon={Phone} type="tel" value={values.phone} onChange={update} placeholder="+254 712 345 678" autoComplete="tel" hint="SHOWN ON RESUME" error={errors.phone} disabled={loading} />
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

      {activeTab === 'experience' && <div id="experience-panel" role="tabpanel" aria-labelledby="experience-tab">
        <ProfessionalExperienceFields values={values} onChange={updateApplication} disabled={loading} error={errors.background} />
      </div>}

      {errors.form && <div className="form-error-banner" role="alert">{errors.form}</div>}
      <button className="generate-button" type="submit" disabled={loading}>
        {loading ? <span className="spinner" /> : null}
        <span>{loading ? (PRICE_PER_RESUME === 0 ? 'Generating your resume…' : 'Waiting for M-Pesa…') : PRICE_PER_RESUME === 0 ? 'Generate Resume (Free)' : `Pay KSh ${PRICE_PER_RESUME * (values.platforms?.length || 0)} & Generate`}</span>
        {!loading && null}
      </button>
      <div className="form-privacy"><span>{PRICE_PER_RESUME === 0 ? 'Temporary free test mode — no M-Pesa charge will be made.' : 'M-Pesa payment is confirmed before your resume is generated.'}</span></div>
    </form>;
}
