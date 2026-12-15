import { ArrowLeft, CircleCheck, Download, Eye, FileText, FlaskConical, LayoutTemplate, LoaderCircle, Mail, Pencil, Phone, RefreshCw, ShieldCheck, Sparkles, Trash2, WandSparkles } from 'lucide-react';
import ResumePreview from './ResumePreview.jsx';
import TemplateThumbnail from './TemplateThumbnail.jsx';
import { templates } from '../sample.js';
import { platformLabel } from '../platforms.js';

export default function Studio({ resume, variants = [], onVariantChange, template, onTemplate, onRegenerate, onDownload, onEdit, onDelete, regenerating, downloading }) {
  const currentTemplate = templates.find((item) => item.id === template) || templates[0];
  const generatedBackground = Boolean(resume.profile.generatedBackground);
  const initials = resume.personal.fullName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase();

  return (
    <main className="studio-page">
      <div className="studio-heading page-shell wide-shell">
        <div>
          <div className="studio-kicker"><span className="success-icon"><CircleCheck size={15} /></span><span>YOUR RESUME WORKSPACE</span></div>
          <h1>Your sample is ready<span>.</span></h1>
          <p>{resume.personal.target ? `Tailored for ${platformLabel(resume.personal.target.platform)} as ${resume.profile.title}.` : `A fresh ${resume.profile.title.toLowerCase()} draft, built around your details.`}</p>
        </div>
        <div className="studio-actions">
          <button type="button" className="secondary-button regenerate-button" onClick={onRegenerate} disabled={regenerating || downloading}>
            <RefreshCw size={17} className={regenerating ? 'spinning' : ''} />
            <span>{regenerating ? 'Regenerating…' : 'Regenerate Resume'}</span>
          </button>
          <button type="button" className="primary-button download-button" onClick={onDownload} disabled={downloading || regenerating}>
            {downloading ? <LoaderCircle size={17} className="spinning" /> : <Download size={17} />}
            <span>{downloading ? 'Preparing PDF…' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      <div className="studio-layout page-shell wide-shell">
        <aside className="studio-sidebar">
          <section className="sidebar-card personal-card">
            <div className="sidebar-card-title"><span>YOUR DETAILS</span><button type="button" onClick={onEdit} aria-label="Edit personal details"><Pencil size={14} /></button></div>
            <div className="personal-identity"><div className="initials-avatar">{initials}</div><div><h2>{resume.personal.fullName}</h2><p>{resume.profile.title}</p></div></div>
            <div className="personal-contact"><span><Mail size={14} />{resume.personal.email}</span><span><Phone size={14} />{resume.personal.phone}</span></div>
            <div className="generation-badge"><WandSparkles size={14} /><span>{generatedBackground ? (resume.generationMode === 'ai' ? 'AI-generated sample' : 'Smart engine sample') : (resume.generationMode === 'ai' ? 'AI-tailored draft' : 'Smart engine tailored draft')}</span></div>
            <button type="button" className="edit-details-button" onClick={onEdit}><ArrowLeft size={14} />Edit personal details</button>
          </section>

          {variants.length > 1 && <section className="sidebar-card variant-panel">
            <div className="sidebar-card-title"><span>TAILORED RESUMES</span><small>{variants.length} PLATFORMS</small></div>
            <div className="variant-list">
              {variants.map((variant) => <button type="button" key={variant.id} className={variant.id === resume.id ? 'active' : ''} onClick={() => onVariantChange(variant.id)}>
                <strong>{platformLabel(variant.personal.target.platform)}</strong><span>{variant.profile.title}</span>
              </button>)}
            </div>
          </section>}

          <section className="sidebar-card template-panel">
            <div className="sidebar-card-title"><span><LayoutTemplate size={14} />CHOOSE A TEMPLATE</span><small>6 STYLES</small></div>
            <div className="studio-template-list">
              {templates.map((item) => (
                <TemplateThumbnail key={item.id} template={item} selected={template === item.id} onClick={() => onTemplate(item.id)} />
              ))}
            </div>
          </section>

          <section className="sidebar-card sample-info-card">
            <div className="sample-info-icon"><ShieldCheck size={19} /></div>
            <div><h3>{generatedBackground ? 'Fictional sample background.' : 'Draft, not a credential.'}</h3><p>{generatedBackground ? 'Employment, education, certifications, and projects are generated fictional samples. Contact details and user-added skills remain user-provided.' : 'Work history, education, and certifications come only from your input. Platform targeting never implies platform employment.'}</p></div>
            <button type="button" onClick={onDelete}><Trash2 size={13} />Delete stored resume</button>
          </section>
        </aside>

        <section className="preview-workspace">
          <div className="preview-toolbar">
            <div><Eye size={16} /><span>Live preview</span><span className="toolbar-divider" /><strong>{currentTemplate.name}</strong></div>
            <div><span className="paper-size">US LETTER</span><span>8.5 × 11 in</span></div>
          </div>
          <div className="workspace-fiction-notice"><FlaskConical size={15} /><span><strong>{generatedBackground ? 'Fictional sample.' : 'Tailored draft.'}</strong> {generatedBackground ? 'Background is generated and unverified. Platform targeting is not employment history.' : 'Review generated wording before use. Platform targeting is not employment history.'}</span></div>
          <div className="studio-preview-area">
            {regenerating && <div className="regenerating-overlay"><div><span className="large-spinner"><Sparkles size={25} /></span><h3>Tailoring your {resume.personal.target ? platformLabel(resume.personal.target.platform) : 'platform'} resume…</h3><p>Your personal details and background will stay exactly the same.</p></div></div>}
            <ResumePreview resume={resume} template={template} maxScale={0.92} />
          </div>
          <div className="preview-footnote"><FileText size={14} /><span>Preview scales to fit your screen. Your PDF exports at full size with automatic page breaks and selectable text.</span></div>
        </section>
      </div>

      <div className="mobile-studio-actions">
        <button type="button" className="secondary-button" onClick={onRegenerate} disabled={regenerating}><RefreshCw size={17} />Regenerate</button>
        <button type="button" className="primary-button" onClick={onDownload} disabled={downloading}><Download size={17} />{downloading ? 'Preparing…' : 'Download PDF'}</button>
      </div>
    </main>
  );
}
