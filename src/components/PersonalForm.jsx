import { useState } from 'react';
import { ArrowRight, CalendarDays, Linkedin, LockKeyhole, Mail, Phone, Sparkles, UserRound } from 'lucide-react';

export const emptyForm = { fullName: '', dob: '', phone: '', email: '', linkedin: '' };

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

export default function PersonalForm({ values, onChange, onSubmit, loading, serverErrors }) {
  const [localErrors, setLocalErrors] = useState({});
  const errors = { ...localErrors, ...serverErrors };

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values);
    setLocalErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) await onSubmit();
  }

  function update(event) {
    onChange({ ...values, [event.target.name]: event.target.value });
    if (localErrors[event.target.name]) setLocalErrors({ ...localErrors, [event.target.name]: undefined });
  }

  return (
    <form className="personal-form-card" onSubmit={handleSubmit} noValidate>
      <div className="form-card-heading">
        <div className="form-icon"><Sparkles size={20} /></div>
        <div>
          <span className="eyebrow">START WITH THE ESSENTIALS</span>
          <h2>Tell us about you.</h2>
          <p>Five quick fields. We’ll imagine the rest.</p>
        </div>
      </div>

      <div className="form-fields">
        <Field id="fullName" label="Full name" icon={UserRound} value={values.fullName} onChange={update} placeholder="e.g. Jordan Taylor" autoComplete="name" error={errors.fullName} disabled={loading} />
        <div className="form-row">
          <Field id="dob" label="Date of birth" icon={CalendarDays} type="date" value={values.dob} onChange={update} autoComplete="bday" error={errors.dob} disabled={loading} max={new Date().toISOString().slice(0, 10)} />
          <Field id="phone" label="Phone number" icon={Phone} type="tel" value={values.phone} onChange={update} placeholder="(555) 010-0199" autoComplete="tel" error={errors.phone} disabled={loading} />
        </div>
        <Field id="email" label="Email address" icon={Mail} type="email" value={values.email} onChange={update} placeholder="you@example.com" autoComplete="email" error={errors.email} disabled={loading} />
        <Field id="linkedin" label="LinkedIn profile" icon={Linkedin} type="url" value={values.linkedin} onChange={update} placeholder="https://www.linkedin.com/in/yourname" autoComplete="url" hint="OPTIONAL" error={errors.linkedin} disabled={loading} />
      </div>

      <p className="dob-note">Your birth date shapes the fictional timeline and is never shown on the resume.</p>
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
