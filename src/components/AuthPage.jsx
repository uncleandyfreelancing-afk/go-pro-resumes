import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, FileDown, LayoutTemplate, LockKeyhole, Mail, ShieldCheck, Sparkles, UserRound, WandSparkles } from 'lucide-react';
import { useAuth } from '../auth.jsx';
export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.notice;
  const {
    user,
    setUser
  } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (user) navigate('/app', {
      replace: true
    });
  }, [user, navigate]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err === 'google_not_configured') {
      setErrors({ form: 'Google sign-in is not configured yet. Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Vercel.' });
    } else if (err === 'google_failed') {
      setErrors({ form: 'Google sign-in failed or was cancelled. Please try again.' });
    }
  }, []);
  function switchMode(nextMode) {
    setMode(nextMode);
    setErrors({});
  }
  function update(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
    if (errors[event.target.name]) setErrors({
      ...errors,
      [event.target.name]: undefined
    });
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
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrors(data.fields || {
          form: data.error || 'Unable to continue. Please try again.'
        });
        return;
      }
      setUser(data.user);
      navigate('/app', {
        replace: true
      });
    } catch {
      setErrors({
        form: 'Unable to connect. Please check your connection and try again.'
      });
    } finally {
      setLoading(false);
    }
  }
  return <div className="auth-page">
      <section className="auth-panel">
        <Link className="brand auth-brand" to="/" aria-label="Go Pro Resumes home"><img className="brand-logo" src="/logo-light.png" alt="Go Pro Resumes" /></Link>
        <div className="auth-panel-content">
          <span className="auth-panel-eyebrow">YOUR CAREER STORY STARTS HERE</span>
          <h1>A smarter resume is just a few clicks away.</h1>
          <p>Join Go Pro Resumes and turn a few simple details into a polished professional sample.</p>
          <div className="auth-benefits">
            <div><span></span><div><strong>Platform-tailored resumes</strong><p>Explore 62 remote-work platforms with role-specific customization.</p></div></div>
            <div><span></span><div><strong>Six professional templates</strong><p>Find a clean, readable style that fits your story.</p></div></div>
            <div><span></span><div><strong>Instant US Letter PDFs</strong><p>Download polished, selectable-text resumes in seconds.</p></div></div>
          </div>
        </div>
        <div className="auth-panel-footer"><span>Fictional content is always clearly labeled. Your contact details are never treated as proof of qualifications.</span></div>
      </section>

      <main className="auth-form-side">
        <Link className="auth-back-link" to="/">Back to home</Link>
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
          {notice && <div className="auth-notice" role="status"><LockKeyhole size={15} /><span>{notice}</span></div>}
          <form onSubmit={submit} noValidate>
            {mode === 'signup' && <div className={`auth-field ${errors.name ? 'has-error' : ''}`}><label htmlFor="auth-name">Full name</label><div className="auth-input"><UserRound size={17} /><input id="auth-name" name="name" value={form.name} onChange={update} placeholder="Jordan Taylor" autoComplete="name" disabled={loading} /></div>{errors.name && <p>{errors.name}</p>}</div>}
            <div className={`auth-field ${errors.email ? 'has-error' : ''}`}><label htmlFor="auth-email">Email address</label><div className="auth-input"><Mail size={17} /><input id="auth-email" name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" disabled={loading} /></div>{errors.email && <p>{errors.email}</p>}</div>
            <div className={`auth-field ${errors.password ? 'has-error' : ''}`}><div className="auth-password-label"><label htmlFor="auth-password">Password</label>{mode === 'signup' && <span>8+ characters</span>}</div><div className="auth-input"><input id="auth-password" name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={update} placeholder="Enter your password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} disabled={loading} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>{errors.password && <p>{errors.password}</p>}</div>
            {mode === 'signup' && <div className="auth-password-hint"><Check size={13} />Include at least one letter and one number</div>}
            {errors.form && <div className="auth-error" role="alert">{errors.form}</div>}
            <button className="auth-submit" type="submit" disabled={loading}>{loading ? <span className="spinner" /> : <span>{mode === 'login' ? 'Log in' : 'Create free account'}</span>}{!loading && null}</button>
          </form>
          <div className="auth-divider"><span>OR</span></div>
          <a className="guest-button" href="/api/auth/google" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '10px' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>Continue with Google</span>
          </a>
                    <p className="auth-switch-copy">{mode === 'login' ? 'New to Go Pro Resumes?' : 'Already have an account?'} <button type="button" onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}>{mode === 'login' ? 'Create an account' : 'Log in'}</button></p>
          <div className="auth-security"><span>Passwords are hashed with scrypt. Sessions use secure HttpOnly cookies.</span></div>
        </div>
      </main>
    </div>;
}
