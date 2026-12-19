import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, LayoutTemplate, LockKeyhole, Mail, ShieldCheck, Sparkles, UserRound, WandSparkles } from 'lucide-react';
import { useAuth } from '../auth.jsx';

const benefits = [
  { icon: LayoutTemplate, title: 'Save every resume', text: 'Keep your templates and tailored versions in your workspace.' },
  { icon: ShieldCheck, title: 'Private by default', text: 'Your details stay behind a secure, password-protected account.' },
  { icon: Sparkles, title: '62 platforms', text: 'Get a resume tailored to each remote-work platform you pick.' },
];

export default function AuthGate({ onAuthenticated }) {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [mode, setMode] = useState('signup');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && onAuthenticated) onAuthenticated();
  }, [user, onAuthenticated]);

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
    } catch {
      setErrors({ form: 'Unable to connect. Please check your connection and try again.' });
    } finally {
      setLoading(false);
    }
  }

  return <main className="auth-gate-page">
    <section className="auth-gate-panel">
      <div className="auth-gate-panel-content">
        <span className="auth-gate-eyebrow">ONE STEP AWAY</span>
        <h1>Log in or create your account to open the generator.</h1>
        <p>The resume builder lives behind your account so your templates, saved resumes, and personal details stay yours — across sessions and devices.</p>
        <div className="auth-gate-benefits">
          {benefits.map(({ icon: Icon, title, text }) => <div key={title}>
            <span className="auth-gate-benefit-icon"><Icon size={16} /></span>
            <div><strong>{title}</strong><p>{text}</p></div>
          </div>)}
        </div>
        <div className="auth-gate-note"><Check size={13} />Free to use. No card required.</div>
      </div>
    </section>

    <section className="auth-gate-form-side">
      <div className="auth-card auth-gate-card">
        <div className="auth-tabs" role="tablist" aria-label="Authentication options">
          <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>Create account</button>
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Log in</button>
        </div>
        <div className="auth-card-heading">
          <span className="eyebrow">{mode === 'signup' ? 'GET STARTED FREE' : 'WELCOME BACK'}</span>
          <h2>{mode === 'signup' ? 'Create your account.' : 'Log in to your account.'}</h2>
          <p>{mode === 'signup' ? 'Takes less than a minute.' : 'Enter your details to continue to your workspace.'}</p>
        </div>
        <form onSubmit={submit} noValidate>
          {mode === 'signup' && <div className={`auth-field ${errors.name ? 'has-error' : ''}`}>
            <label htmlFor="gate-name">Full name</label>
            <div className="auth-input"><UserRound size={17} /><input id="gate-name" name="name" value={form.name} onChange={update} placeholder="Jordan Taylor" autoComplete="name" disabled={loading} /></div>
            {errors.name && <p>{errors.name}</p>}
          </div>}
          <div className={`auth-field ${errors.email ? 'has-error' : ''}`}>
            <label htmlFor="gate-email">Email address</label>
            <div className="auth-input"><Mail size={17} /><input id="gate-email" name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" disabled={loading} /></div>
            {errors.email && <p>{errors.email}</p>}
          </div>
          <div className={`auth-field ${errors.password ? 'has-error' : ''}`}>
            <div className="auth-password-label"><label htmlFor="gate-password">Password</label>{mode === 'signup' && <span>8+ characters</span>}</div>
            <div className="auth-input">
              <input id="gate-password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={update} placeholder="Enter your password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} disabled={loading} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? '••••' : '••••'}</button>
            </div>
            {errors.password && <p>{errors.password}</p>}
          </div>
          {mode === 'signup' && <div className="auth-password-hint"><Check size={13} />Include at least one letter and one number</div>}
          {errors.form && <div className="auth-error" role="alert">{errors.form}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? <span className="spinner" /> : <span>{mode === 'signup' ? 'Create free account' : 'Log in'}</span>}
          </button>
        </form>
        <div className="auth-divider"><span>OR</span></div>
        <a className="guest-button google-guest-button" href="/api/auth/google">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span>Continue with Google</span>
        </a>
        <p className="auth-switch-copy">{mode === 'signup' ? 'Already have an account?' : 'New to Go Pro Resumes?'} <button type="button" onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}>{mode === 'signup' ? 'Log in' : 'Create an account'}</button></p>
        <div className="auth-security"><span><LockKeyhole size={12} />Passwords are hashed with scrypt. Sessions use secure HttpOnly cookies.</span></div>
      </div>
      <button className="auth-gate-back" type="button" onClick={() => navigate('/')}>
        <ArrowRight size={14} style={{ transform: 'rotate(180deg)' }} /> Back to home
      </button>
    </section>
  </main>;
}
