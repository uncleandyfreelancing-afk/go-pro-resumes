import { useState } from 'react';
import { ArrowRight, ArrowUpRight, BadgeCheck, BriefcaseBusiness, Check, Clock3, FileDown, LayoutTemplate, ShieldCheck, Sparkles, WandSparkles } from 'lucide-react';
import PersonalForm from './PersonalForm.jsx';
import { PRICE_PER_RESUME } from '../pricing.js';
import ResumePreview from './ResumePreview.jsx';
import TemplateThumbnail from './TemplateThumbnail.jsx';
import { sampleResume, templates } from '../sample.js';
const benefits = [{
  title: 'Original every time',
  text: 'Fresh roles, achievements, and skills.'
}, {
  title: 'Six polished templates',
  text: 'Switch styles with a single click.'
}, {
  title: 'PDF-ready in seconds',
  text: 'Crisp, selectable text on US Letter.'
}];
export default function Home({
  form,
  setForm,
  onGenerate,
  loading,
  errors,
  onOpenSample
}) {
  const [showcaseTemplate, setShowcaseTemplate] = useState('modern');
  return <main className="home-page">
      <section className="hero-section">
        <div className="hero-orb orb-one" aria-hidden="true" />
        <div className="hero-orb orb-two" aria-hidden="true" />
        <div className="hero-grid page-shell">
          <div className="hero-copy">
            <div className="hero-badge"><span>AI-POWERED RESUME SAMPLE STUDIO</span><span className="badge-dot" /><span>US EDITION</span></div>
            <h1>Create Your <span>Professional Resume</span> in Seconds.</h1>
            <p className="hero-description">Turn your details into a tailored remote-work resume for the platforms you choose. Add up to four real work roles, or explore a clearly labeled fictional background for testing.</p>
            <div className="hero-checks">
              <span><Check size={15} />No writing required</span>
              <span><Check size={15} />Free account</span>
              <span><Check size={15} />Instant PDF</span>
            </div>
            <div className="career-path-card">
              <div className="career-path-icon"></div>
              <div>
                <strong>One form. 62 remote-work platforms.</strong>
                <p>{PRICE_PER_RESUME === 0 ? 'Free test mode is on so you can review the resume output.' : `KSh ${PRICE_PER_RESUME} per resume. Each selected platform gets its own tailored version.`}</p>
                <div className="profession-chips"><span>Outlier</span><span>Appen</span><span>DataAnnotation</span><span>+59 more</span></div>
              </div>
            </div>
          </div>
          <div className="hero-form-wrap" id="generator">
            <div className="form-decoration decoration-top"><span className="decoration-check"><Check size={12} /></span><span>ATS-friendly formatting</span></div>
            <PersonalForm values={form} onChange={setForm} onSubmit={onGenerate} loading={loading} serverErrors={errors} />
            <div className="form-decoration decoration-bottom"><span>From blank page to polished sample in under a minute</span></div>
          </div>
        </div>
      </section>

      <section className="benefit-strip page-shell" aria-label="Product benefits">
        {benefits.map(({
        icon: Icon,
        title,
        text
      }) => <div className="benefit-item" key={title}>
            <div className="benefit-icon"></div>
            <div><strong>{title}</strong><span>{text}</span></div>
          </div>)}
      </section>

      <section className="showcase-section" id="templates">
        <div className="page-shell">
          <div className="section-heading centered-heading">
            <span className="eyebrow">SIX SIGNATURE STYLES</span>
            <h2>One story. Six ways to tell it.</h2>
            <p>Every template is thoughtfully spaced, easy to scan, and designed for a clean US Letter PDF.</p>
          </div>
          <div className="showcase-grid">
            <div className="sample-preview-card">
              <div className="sample-card-topbar">
                <div><span className="live-dot" />LIVE SAMPLE PREVIEW</div>
                <span>8.5 × 11 IN</span>
              </div>
              <ResumePreview resume={sampleResume} template={showcaseTemplate} maxScale={0.7} clipHeight={610} />
              <button className="view-sample-button" type="button" onClick={() => onOpenSample(showcaseTemplate)}>View full sample</button>
            </div>
            <div className="showcase-controls">
              <span className="mini-label">CHOOSE YOUR LOOK</span>
              <h3>Professional doesn’t have to mean predictable.</h3>
              <p>Try a different template without changing a single word. Your content stays intact while the design adapts around it.</p>
              <div className="showcase-template-list">
                {templates.map(template => <TemplateThumbnail key={template.id} template={template} selected={showcaseTemplate === template.id} onClick={() => setShowcaseTemplate(template.id)} compact />)}
              </div>
              <div className="showcase-note"><span><strong>Built for readability.</strong> Real text, clear hierarchy, and no graphics that get in the way.</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="how-section page-shell" id="how-it-works">
        <div className="section-heading">
          <span className="eyebrow">HOW IT WORKS</span>
          <h2>Less typing. More possibility.</h2>
          <p>A complete fictional career profile, built around the details you choose to share.</p>
        </div>
        <div className="steps-grid">
          <article className="step-card">
            <span className="step-number">01</span><div className="step-icon"></div>
            <h3>Add your essentials</h3><p>Name, birth date, phone, email, and an optional LinkedIn URL. Add real professional experience whenever you are ready.</p>
          </article>
          <article className="step-card featured-step">
            <span className="step-number">02</span><div className="step-icon"></div>
            <h3>Let the story unfold</h3><p>We match a profession, US location, employers, education, skills, and achievements into one coherent sample.</p>
          </article>
          <article className="step-card">
            <span className="step-number">03</span><div className="step-icon"></div>
            <h3>Make it yours</h3><p>Switch templates, regenerate for a fresh career path, and download a polished multi-page PDF.</p>
          </article>
        </div>
        <div className="fiction-notice"><div><strong>Automatic, clearly labeled background.</strong><span>Employment, education, certifications, and projects are generated as fictional content. Contact details remain user-provided. Platform selection never implies platform experience.</span></div></div>
      </section>

      <section className="bottom-cta page-shell">
        <div className="cta-orb" aria-hidden="true" />
        <div><span className="eyebrow">YOUR BLANK PAGE ENDS HERE</span><h2>Ready to meet your next resume?</h2><p>Automatic background. 62 platforms. Separate tailored resumes.</p></div>
        <a className="cta-button" href="#generator">Create my sample</a>
      </section>

      <footer className="site-footer page-shell">
        <div className="footer-brand"><img className="footer-logo" src="/logo.png" alt="Go Pro Resumes" /></div>
        <p>Support: <a href="mailto:uncleandyfreelancing@gmail.com">uncleandyfreelancing@gmail.com</a></p>
        <span>Personal details expire after 24 hours.</span>
      </footer>
    </main>;
}
