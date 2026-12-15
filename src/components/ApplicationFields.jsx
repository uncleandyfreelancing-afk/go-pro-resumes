import { useState } from 'react';
import { Check, Info, Search, Sparkles } from 'lucide-react';
import { PLATFORMS, ROLES } from '../platforms.js';

export default function ApplicationFields({ values, onChange, errors, disabled }) {
  const [query, setQuery] = useState('');
  const selectedPlatforms = values.platforms || [];
  const normalizedQuery = query.trim().toLowerCase();
  const filteredPlatforms = PLATFORMS.filter((platform) => {
    if (!normalizedQuery) return true;
    return [platform.label, platform.category, ...platform.focus].join(' ').toLowerCase().includes(normalizedQuery);
  });
  const categories = [...new Set(filteredPlatforms.map((platform) => platform.category))];

  function togglePlatform(platform) {
    const next = selectedPlatforms.includes(platform)
      ? selectedPlatforms.filter((item) => item !== platform)
      : [...selectedPlatforms, platform];
    onChange('platforms', next);
  }

  function renderPlatform(platform) {
    const selected = selectedPlatforms.includes(platform.id);
    return <label className={`platform-option ${selected ? 'selected' : ''}`} key={platform.id}>
      <input type="checkbox" checked={selected} onChange={() => togglePlatform(platform.id)} disabled={disabled} />
      <span className="platform-check">{selected && <Check size={11} />}</span>
      <span>{platform.label}</span>
    </label>;
  }

  return (
    <div className="application-panel">
      <fieldset className={`platform-fieldset ${errors.platforms ? 'has-error' : ''}`}>
        <div className="field-label-row">
          <legend>Remote work platforms</legend>
          <span>{selectedPlatforms.length} SELECTED</span>
        </div>
        <div className="platform-search">
          <Search size={14} />
          <input id="platform-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${PLATFORMS.length} platforms…`} disabled={disabled} />
          <span>{filteredPlatforms.length}</span>
        </div>
        <div className="platform-groups">
          {categories.map((category) => <section className="platform-group" key={category}>
            <h4>{category}</h4>
            <div className="platform-grid">{filteredPlatforms.filter((platform) => platform.category === category).map(renderPlatform)}</div>
          </section>)}
          {!filteredPlatforms.length && <p className="background-empty-note">No platforms match “{query}”. Try a different search.</p>}
        </div>
        {errors.platforms && <p className="field-error">{errors.platforms}</p>}
        {selectedPlatforms.includes('unshake') && <p className="platform-warning"><Info size={12} />Unshake could not be verified as a platform name. Confirm it before using this option.</p>}
        {selectedPlatforms.length > 1 && <p className="multi-platform-note">You’ll receive a separate tailored resume for each of your {selectedPlatforms.length} selected platforms.</p>}
      </fieldset>

      <div className="form-field">
        <div className="field-label-row"><label htmlFor="target-role">Target job role</label><span>REQUIRED</span></div>
        <select id="target-role" value={values.role} onChange={(event) => onChange('role', event.target.value)} disabled={disabled}>
          {ROLES.map((role) => <option value={role.id} key={role.id}>{role.label}</option>)}
        </select>
      </div>

      {values.role === 'other' && <div className={`form-field ${errors.customRole ? 'has-error' : ''}`}>
        <div className="field-label-row"><label htmlFor="custom-role">Specify the remote role</label><span>REQUIRED</span></div>
        <input id="custom-role" value={values.customRole} onChange={(event) => onChange('customRole', event.target.value)} placeholder="e.g. AI Content Reviewer" maxLength={80} disabled={disabled} />
        {errors.customRole && <p className="field-error">{errors.customRole}</p>}
      </div>}

      <div className={`form-field ${errors.jobDescription ? 'has-error' : ''}`}>
        <div className="field-label-row"><label htmlFor="job-description">Job description</label><span>OPTIONAL</span></div>
        <textarea id="job-description" value={values.jobDescription} onChange={(event) => onChange('jobDescription', event.target.value)} placeholder="Paste the actual job description to prioritize its requirements over generic platform guidance…" rows={5} maxLength={10000} disabled={disabled} />
        <p className="job-description-note">Actual requirements take priority over generic platform guidance.</p>
      </div>

      <div className="auto-background-note"><Sparkles size={14} /><p><strong>Automatic background and skills.</strong> Work history, education, projects, certifications, and role-relevant competencies are generated automatically as clearly labeled fictional samples.</p></div>
    </div>
  );
}
