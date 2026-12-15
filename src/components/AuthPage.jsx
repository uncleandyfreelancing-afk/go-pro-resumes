import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, FileDown, LayoutTemplate, LockKeyhole, Mail, ShieldCheck, Sparkles, UserRound, WandSparkles } from 'lucide-react';
import { useAuth } from '../auth.jsx';

export default function AuthPage() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate('/app', { replace: true });
  }, [user, navigate]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setErrors({});
  }

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    if (errors[event.target.name]) setErrors({ ...errors, [event.target.name]: undefined });
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (mode === 'signup' && form.name.trim().length < 2) nextErrors.name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) nextErrors.password = 'Use 8+ characters with a letter and number.';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);
    setErrors({});
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrors(data.fields || { form: data.error || 'Unable to continue. Please try again.' });
        return;
      }
      setUser(data.user);
      navigate('/app', { replace: true });
    } catch {
      setErrors({ form: 'Unable to connect. Please check your connection and try again.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-panel">
        <Link className="brand auth-brand" to="/" aria-label="Go Pro Resumes home"><span className="brand-mark"><Sparkles size={20} /></span><span className="brand-word">go pro</span><span className="brand-divider" /><span className="brand-subtitle">RESUMES</span></Link>
        <div className="auth-panel-content">
          <span className="auth-panel-eyebrow"><Sparkles size={14} />YOUR CAREER STORY STARTS HERE</span>
          <h1>A smarter resume is just a few clicks away.</h1>
          <p>Join Go Pro Resumes and turn a few simple details into a polished professional sample.</p>
          <div className="auth-benefits">
            <div><span><WandSparkles size={18} /></span><div><strong>Unique professional samples</strong><p>Explore 17 US career paths with original fictional details.</p></div></div>
            <div><span><LayoutTemplate size={18} /></span><div><strong>Six professional templates</strong><p>Find a clean, readable style that fits your story.</p></div></div>
            <div><span><FileDown size={18} /></span><div><strong>Instant US Letter PDFs</strong><p>Download polished, selectable-text resumes in seconds.</p></div></div>
          </div>
        </div>
        <div className="auth-panel-footer"><ShieldCheck size={17} /><span>Fictional content is always clearly labeled. Your contact details are never treated as proof of qualifications.</span></div>
      </section>

      <main className="auth-form-side">
        <Link className="auth-back-link" to="/"><ArrowLeft size={15} />Back to home</Link>
        <div className="auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Authentication options">
            <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Log in</button>
            <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>Create account</button>
          </div>
          <div className="auth-card-heading">
            <span className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED FREE'}</span>
            <h2>{mode === 'login' ? 'Log in to your account.' : 'Create your account.'}</h2>
            <p>{mode === 'login' ? 'Enter your details to continue to your workspace.' : 'One account. Every template. Endless possibilities.'}</p>
          </div>
          <form onSubmit={submit} noValidate>
            {mode === 'signup' && <div className={`auth-field ${errors.name ? 'has-error' : ''}`}><label htmlFor="auth-name">Full name</label><div className="auth-input"><UserRound size={17} /><input id="auth-name" name="name" value={form.name} onChange={update} placeholder="Jordan Taylor" autoComplete="name" disabled={loading} /></div>{errors.name && <p>{errors.name}</p>}</div>}
            <div className={`auth-field ${errors.email ? 'has-error' : ''}`}><label htmlFor="auth-email">Email address</label><div className="auth-input"><Mail size={17} /><input id="auth-email" name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" disabled={loading} /></div>{errors.email && <p>{errors.email}</p>}</div>
            <div className={`auth-field ${errors.password ? 'has-error' : ''}`}><div className="auth-password-label"><label htmlFor="auth-password">Password</label>{mode === 'signup' && <span>8+ characters</span>}</div><div className="auth-input"><LockKeyhole size={17} /><input id="auth-password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={update} placeholder="Enter your password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} disabled={loading} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>{errors.password && <p>{errors.password}</p>}</div>
            {mode === 'signup' && <div className="auth-password-hint"><Check size={13} />Include at least one letter and one number</div>}
            {errors.form && <div className="auth-error" role="alert">{errors.form}</div>}
            <button className="auth-submit" type="submit" disabled={loading}>{loading ? <span className="spinner" /> : <span>{mode === 'login' ? 'Log in' : 'Create free account'}</span>}{!loading && <ArrowRight size={17} />}</button>
          </form>
          <div className="auth-divider"><span>OR</span></div>
          <Link className="guest-button" to="/app">Continue as guest<ArrowRight size={15} /></Link>
          <p className="auth-switch-copy">{mode === 'login' ? 'New to Go Pro Resumes?' : 'Already have an account?'} <button type="button" onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}>{mode === 'login' ? 'Create an account' : 'Log in'}</button></p>
          <div className="auth-security"><LockKeyhole size={12} /><span>Passwords are hashed with scrypt. Sessions use secure HttpOnly cookies.</span></div>
        </div>
      </main>
    </div>
  );
}
