import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, BriefcaseBusiness, Check, FileDown, LayoutTemplate, LockKeyhole, ShieldCheck, Sparkles, UserRound, WandSparkles } from 'lucide-react';
import { useAuth } from '../auth.jsx';
import { sampleResume, templates } from '../sample.js';
import ResumePreview from './ResumePreview.jsx';
import TemplateThumbnail from './TemplateThumbnail.jsx';

export default function LandingPage() {
  const { user } = useAuth();
  const [template, setTemplate] = useState('modern');

  return (
    <div className="landing-page">
      <header className="landing-header">
        <nav className="navbar page-shell" aria-label="Landing navigation">
          <Link className="brand" to="/" aria-label="Go Pro Resumes home">
            <span className="brand-mark"><Sparkles size={20} /></span><span className="brand-word">go pro</span><span className="brand-divider" /><span className="brand-subtitle">RESUMES</span>
          </Link>
          <div className="nav-links"><a href="#features">Features</a><a href="#templates">Templates</a><a href="#how-it-works">How it works</a></div>
          <div className="nav-actions">
            <Link className="landing-login-link" to={user ? '/app' : '/login'}><UserRound size={15} />{user ? 'Open app' : 'Log in'}</Link>
            <Link className="nav-cta" to={user ? '/app' : '/login'}>Get started<ArrowRight size={15} /></Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="landing-hero page-shell">
          <div className="landing-hero-copy">
            <div className="hero-badge"><Sparkles size={14} /><span>YOUR NEXT OPPORTUNITY STARTS HERE</span></div>
            <h1>Go further with a resume that <span>stands out.</span></h1>
            <p>Build a polished, professional US resume sample in seconds. Choose your style, explore a unique career story, and download a beautifully formatted PDF.</p>
            <div className="landing-hero-actions">
              <Link className="landing-primary-cta" to={user ? '/app' : '/login'}>Start building — it’s free<ArrowRight size={18} /></Link>
              <Link className="landing-secondary-cta" to="/app">Try the generator</Link>
            </div>
            <div className="landing-trust"><span><Check size={14} />No credit card</span><span><Check size={14} />Guest access</span><span><Check size={14} />Instant PDF</span></div>
            <div className="landing-professions"><BriefcaseBusiness size={18} /><span>Built for 17 career paths, from engineering and nursing to finance and design.</span></div>
          </div>
          <div className="landing-visual">
            <div className="landing-visual-glow" aria-hidden="true" />
            <div className="landing-resume-card">
              <div className="sample-card-topbar"><div><span className="live-dot" />LIVE SAMPLE PREVIEW</div><span>US LETTER</span></div>
              <ResumePreview resume={sampleResume} template={template} maxScale={0.68} clipHeight={570} />
            </div>
            <div className="landing-float-card float-ai"><span><WandSparkles size={16} /></span><div><strong>Unique every time</strong><small>Fresh fictional career details</small></div></div>
            <div className="landing-float-card float-pdf"><span><FileDown size={16} /></span><div><strong>PDF-ready</strong><small>Polished & professional</small></div></div>
          </div>
        </section>

        <section className="landing-stats page-shell" aria-label="Product highlights">
          <div><strong>17</strong><span>US career paths</span></div><div><strong>6</strong><span>Professional templates</span></div><div><strong>2–4</strong><span>Fictional work entries</span></div><div><strong>8.5×11</strong><span>US Letter PDF output</span></div>
        </section>

        <section className="landing-features page-shell" id="features">
          <div className="section-heading centered-heading"><span className="eyebrow"><BadgeCheck size={14} />EVERYTHING YOU NEED</span><h2>Less formatting. More momentum.</h2><p>From a blank page to a complete professional sample, without the usual busywork.</p></div>
          <div className="landing-feature-grid">
            <article><span className="landing-feature-icon"><WandSparkles size={23} /></span><h3>Intelligent generation</h3><p>Get a coherent professional summary, relevant experience, education, skills, certifications, and achievements.</p><span className="feature-detail">Profession-specific content</span></article>
            <article><span className="landing-feature-icon"><LayoutTemplate size={23} /></span><h3>Six signature templates</h3><p>Move from modern to executive, technical, corporate, minimalist, or creative without rewriting a word.</p><span className="feature-detail">Instant live preview</span></article>
            <article><span className="landing-feature-icon"><FileDown size={23} /></span><h3>Professional PDF export</h3><p>Download crisp, selectable text on US Letter paper with clean spacing and automatic multi-page support.</p><span className="feature-detail">Ready in seconds</span></article>
          </div>
        </section>

        <section className="landing-template-section" id="templates">
          <div className="page-shell landing-template-layout">
            <div className="landing-template-copy"><span className="eyebrow"><LayoutTemplate size={14} />FIND YOUR STYLE</span><h2>Professional, never generic.</h2><p>Every template balances clean typography, thoughtful spacing, and easy scanning. Select a style to preview it above.</p><div className="landing-template-grid">{templates.map((item) => <TemplateThumbnail key={item.id} template={item} selected={template === item.id} onClick={() => { setTemplate(item.id); document.querySelector('.landing-visual')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} compact />)}</div></div>
            <div className="landing-safety-card"><ShieldCheck size={27} /><h3>Clear about what’s fictional.</h3><p>Contact details come from your form. Career history, education, skills, and credentials are generated examples and labeled as such in every preview and PDF.</p><span><LockKeyhole size={14} />Personal details are encrypted at rest</span></div>
          </div>
        </section>

        <section className="landing-how page-shell" id="how-it-works">
          <div className="section-heading centered-heading"><span className="eyebrow"><Sparkles size={14} />HOW IT WORKS</span><h2>Three steps to your next resume.</h2></div>
          <div className="landing-how-grid"><article><span>01</span><h3>Create your account</h3><p>Sign up securely, log in, or continue as a guest. No credit card required.</p></article><article><span>02</span><h3>Add the essentials</h3><p>Share your name, contact details, birth date, and optional LinkedIn profile.</p></article><article><span>03</span><h3>Generate and download</h3><p>Explore your sample, switch templates, regenerate, and export your PDF.</p></article></div>
        </section>

        <section className="landing-bottom-cta page-shell"><div><span className="eyebrow">READY WHEN YOU ARE</span><h2>Your next resume starts here.</h2><p>Five simple fields. Seventeen professions. Endless fictional possibilities.</p></div><Link className="landing-primary-cta" to={user ? '/app' : '/login'}>Create my resume<ArrowRight size={18} /></Link></section>
      </main>

      <footer className="site-footer page-shell"><div className="footer-brand"><span className="brand-mark small"><Sparkles size={17} /></span><strong>go pro</strong><span>Resumes</span></div><p>Fictional resume samples for design, testing, and inspiration.</p><span>Personal details expire after 24 hours.</span></footer>
    </div>
  );
}
