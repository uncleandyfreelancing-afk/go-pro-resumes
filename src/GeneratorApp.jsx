import { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, FlaskConical, LogOut, UserRound, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import AuthGate from './components/AuthGate.jsx';
import Home from './components/Home.jsx';
import Studio from './components/Studio.jsx';
import ResumePreview from './components/ResumePreview.jsx';
import { emptyForm } from './components/PersonalForm.jsx';
import { sampleResume, templates } from './sample.js';
import { PRICE_PER_RESUME } from './pricing.js';
function Navbar({
  studio,
  onHome,
  onOpenSample,
  onEdit
}) {
  const navigate = useNavigate();
  const {
    user,
    logout
  } = useAuth();
  return <header className={`site-header ${studio ? 'studio-header' : ''}`}>
      <nav className="navbar page-shell wide-shell" aria-label="Main navigation">
        <button className="brand" type="button" onClick={onHome} aria-label="Go Pro Resumes home">
          <img className="brand-logo" src="/logo.png" alt="Go Pro Resumes" />
        </button>
        {!studio && <div className="nav-links"><a href="#generator">Generator</a><a href="#templates">Templates</a><a href="#how-it-works">How it works</a></div>}
        {studio && <div className="studio-nav-status"><span className="live-dot" />RESUME WORKSPACE</div>}
        <div className="nav-actions">
          <button className="sample-nav-button" type="button" onClick={() => onOpenSample('modern')}>View sample</button>
          <button className="auth-nav-button" type="button" onClick={user ? logout : () => navigate('/login')} title={user ? `Signed in as ${user.email}` : 'Log in'}>{user ? <LogOut size={14} /> : <UserRound size={14} />}<span>{user ? 'Log out' : 'Log in'}</span></button>
          <button className="nav-cta" type="button" onClick={studio ? onEdit : () => document.getElementById('generator')?.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        })}>{studio ? 'Edit details' : 'Create a sample'}</button>
        </div>
      </nav>
    </header>;
}
function SampleModal({
  template,
  onClose
}) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = event => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);
  const name = templates.find(item => item.id === template)?.name || 'Modern Professional';
  return <div className="modal-backdrop" role="presentation" onMouseDown={event => {
    if (event.target === event.currentTarget) onClose();
  }}>
      <section className="sample-modal" role="dialog" aria-modal="true" aria-labelledby="sample-modal-title">
        <header className="sample-modal-header">
          <div><span className="eyebrow">FULLY FICTIONAL EXAMPLE</span><h2 id="sample-modal-title">{name}</h2></div>
          <button type="button" onClick={onClose} aria-label="Close sample preview"><X size={20} /></button>
        </header>
        <div className="sample-modal-notice">Every detail in this example—including the name and contact information—is invented.</div>
        <div className="sample-modal-preview"><ResumePreview resume={sampleResume} template={template} maxScale={0.9} /></div>
      </section>
    </div>;
}
function PaymentModal({ amount, phone, setPhone, error, loading, onClose, onPay }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !loading) onClose(); }}>
    <section className="payment-modal" role="dialog" aria-modal="true" aria-labelledby="payment-modal-title">
      <button className="payment-modal-close" type="button" onClick={onClose} disabled={loading} aria-label="Close payment dialog"><X size={18} /></button>
      <span className="eyebrow">SECURE M-PESA CHECKOUT</span>
      <h2 id="payment-modal-title">Where should we send the prompt?</h2>
      <p>Enter the M-Pesa number you’ll pay from. This number is only used for payment and will not appear on your resume.</p>
      <form onSubmit={onPay}>
        <label htmlFor="checkout-phone">M-Pesa phone number</label>
        <input id="checkout-phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="0712 345 678" value={phone} onChange={event => setPhone(event.target.value)} aria-invalid={Boolean(error)} />
        {error && <p className="field-error" role="alert">{error}</p>}
        <button className="generate-button" type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Sending prompt…</> : `Pay KSh ${amount} & Generate`}</button>
      </form>
      <small>KSh {PRICE_PER_RESUME} per resume. You’ll receive an M-Pesa prompt on this number.</small>
    </section>
  </div>;
}
async function responseJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'The request could not be completed.');
    error.fields = data.fields;
    error.code = data.code;
    error.status = response.status;
    throw error;
  }
  return data;
}
export default function GeneratorApp() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [view, setView] = useState('home');
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [resume, setResume] = useState(null);
  const [resumeVariants, setResumeVariants] = useState([]);
  const [template, setTemplate] = useState('modern');
  const [generating, setGenerating] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [sampleModal, setSampleModal] = useState(null);
  const [paymentModal, setPaymentModal] = useState(false);
  const [paymentPhone, setPaymentPhone] = useState('');
  const [paymentPhoneError, setPaymentPhoneError] = useState('');
  const [toast, setToast] = useState(null);
  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timeout);
  }, [toast]);

  // If the session expires mid-session, send the visitor back to the sign-in wall.
  function handleAuthError(error) {
    if (error?.status === 401 || error?.code === 'AUTH_REQUIRED') {
      setErrors({});
      navigate('/login', { replace: true });
      return true;
    }
    return false;
  }
  function scrollTop() {
    window.scrollTo({
      top: 0,
      behavior: 'instant'
    });
  }
  async function handleFreeGenerate() {
    setGenerating(true);
    try {
      const data = await responseJson(await fetch('/api/resumes', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form)
      }));
      const variants = data.resumes || [data.resume];
      setResumeVariants(variants); setResume(variants[0]); setTemplate(variants[0].template || 'modern'); setView('studio'); scrollTop();
    } catch (error) {
      if (handleAuthError(error)) return;
      setErrors(error.fields || { form: error.message || 'Unable to generate the resume. Please try again.' });
    } finally { setGenerating(false); }
  }
  function handleGenerate() {
    setErrors({});
    if (PRICE_PER_RESUME === 0) { handleFreeGenerate(); return; }
    if (sessionStorage.getItem('pendingResumePayment')) { handlePaymentConfirm(); return; }
    setPaymentPhoneError('');
    setPaymentModal(true);
  }
  async function handlePaymentConfirm(event) {
    event?.preventDefault();
    const existingPaymentId = sessionStorage.getItem('pendingResumePayment');
    if (!existingPaymentId) {
      const paymentDigits = paymentPhone.replace(/\D/g, '');
      if (!/^(?:254|0)?(?:7|1)\d{8}$/.test(paymentDigits)) { setPaymentPhoneError('Enter a valid Kenyan M-Pesa number, e.g. 0712 345 678.'); return; }
    }
    setPaymentPhoneError('');
    setGenerating(true); setErrors({});
    try {
      let paymentId = sessionStorage.getItem('pendingResumePayment');
      if (!paymentId) {
        const started = await responseJson(await fetch('/api/payments/start', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ personal: form, paymentPhone })
        }));
        paymentId = started.paymentId;
        sessionStorage.setItem('pendingResumePayment', paymentId);
        setToast({ type: 'success', message: `M-Pesa prompt sent. Complete payment of KSh ${started.amount} on your phone.` });
      }
      let status = 'pending';
      for (let attempt = 0; attempt < 100; attempt += 1) {
        await new Promise(resolve => setTimeout(resolve, 3000));
        const checked = await responseJson(await fetch(`/api/payments/${paymentId}`));
        status = checked.status;
        if (status !== 'pending') break;
      }
      if (status !== 'paid' && status !== 'generated') {
        if (status === 'failed' || status === 'mismatch') sessionStorage.removeItem('pendingResumePayment');
        throw new Error(status === 'pending' ? 'Payment is still pending. Your payment session is saved; click again to check it.' : 'Payment was not completed. You can retry when ready.');
      }
      const data = await responseJson(await fetch(`/api/payments/${paymentId}/generate`, { method: 'POST' }));
      sessionStorage.removeItem('pendingResumePayment');
      const variants = data.resumes || [data.resume];
      setResumeVariants(variants); setResume(variants[0]); setTemplate(variants[0].template || 'modern'); setView('studio'); setPaymentModal(false); scrollTop();
    } catch (error) {
      setPaymentModal(false);
      if (handleAuthError(error)) return;
      setErrors(error.fields || { form: error.message || 'Unable to complete payment. Please try again.' });
    } finally { setGenerating(false); }
  }

  async function handleRegenerate() {
    if (!resume) return;
    setRegenerating(true);
    try {
      const response = await fetch(`/api/resumes/${resume.id}/regenerate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          personal: resume.personal,
          currentProfession: resume.profile.professionId,
          template
        })
      });
      const data = await responseJson(response);
      setResume(data.resume);
      setResumeVariants(current => current.map(variant => variant.id === data.resume.id ? data.resume : variant));
      setToast({
        type: 'success',
        message: `New ${data.resume.profile.title} draft created. Your details were preserved.`
      });
    } catch (error) {
      if (handleAuthError(error)) return;
      setToast({
        type: 'error',
        message: error.message
      });
    } finally {
      setRegenerating(false);
    }
  }
  async function handleTemplate(nextTemplate) {
    if (!resume || nextTemplate === template) return;
    setTemplate(nextTemplate);
    setResume({
      ...resume,
      template: nextTemplate
    });
    setResumeVariants(current => current.map(variant => variant.id === resume.id ? {
      ...variant,
      template: nextTemplate
    } : variant));
    try {
      const response = await fetch(`/api/resumes/${resume.id}/template`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          template: nextTemplate
        })
      });
      await responseJson(response);
    } catch (error) {
      if (handleAuthError(error)) return;
      setToast({
        type: 'error',
        message: 'Template changed in the preview, but could not be saved. Download will still use your selection.'
      });
    }
  }
  async function handleDownload() {
    if (!resume) return;
    setDownloading(true);
    try {
      const response = await fetch(`/api/resumes/${resume.id}/pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          template,
          resume
        })
      });
      if (!response.ok) await responseJson(response);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const targetSuffix = resume.personal.target ? `-${resume.personal.target.platform}-${resume.personal.target.role}` : '';
      const safeName = `${resume.personal.fullName}${targetSuffix}`.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'resume';
      link.href = url;
      link.download = `${safeName}-resume.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setToast({
        type: 'success',
        message: 'Your US Letter PDF is ready. Check your downloads.'
      });
    } catch (error) {
      if (handleAuthError(error)) return;
      setToast({
        type: 'error',
        message: error.message || 'PDF download failed. Please try again.'
      });
    } finally {
      setDownloading(false);
    }
  }
  function handleVariantChange(id) {
    const variant = resumeVariants.find(item => item.id === id);
    if (!variant) return;
    setResume(variant);
    setTemplate(variant.template || 'modern');
  }
  function handleEdit() {
    if (resume) setForm(resume.personal);
    setErrors({});
    setView('home');
    setTimeout(() => document.getElementById('generator')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    }), 50);
  }
  async function handleDelete() {
    if (!resume || !window.confirm('Delete this stored sample and its personal details? This cannot be undone.')) return;
    try {
      const response = await fetch(`/api/resumes/${resume.id}`, {
        method: 'DELETE'
      });
      if (!response.ok) await responseJson(response);
      const remaining = resumeVariants.filter(variant => variant.id !== resume.id);
      setResumeVariants(remaining);
      if (remaining.length) {
        setResume(remaining[0]);
        setTemplate(remaining[0].template || 'modern');
      } else {
        setResume(null);
        setForm(emptyForm);
        setView('home');
        scrollTop();
      }
      setToast({
        type: 'success',
        message: 'Stored resume and personal details deleted.'
      });
    } catch (error) {
      if (handleAuthError(error)) return;
      setToast({
        type: 'error',
        message: error.message
      });
    }
  }
  return <div className="app">
      {!user && !authLoading ? <AuthGate onAuthenticated={() => undefined} /> : <>
        <Navbar studio={view === 'studio'} onHome={() => navigate('/')} onOpenSample={setSampleModal} onEdit={handleEdit} />
        {view === 'home' ? <Home form={form} setForm={setForm} onGenerate={handleGenerate} loading={generating} errors={errors} onOpenSample={setSampleModal} /> : resume ? <Studio resume={resume} variants={resumeVariants} onVariantChange={handleVariantChange} template={template} onTemplate={handleTemplate} onRegenerate={handleRegenerate} onDownload={handleDownload} onEdit={handleEdit} onDelete={handleDelete} regenerating={regenerating} downloading={downloading} /> : null}
      </>}
      {sampleModal && <SampleModal template={sampleModal} onClose={() => setSampleModal(null)} />}
      {paymentModal && <PaymentModal amount={PRICE_PER_RESUME * (form.platforms?.length || 0)} phone={paymentPhone} setPhone={value => { setPaymentPhone(value); setPaymentPhoneError(''); }} error={paymentPhoneError} loading={generating} onClose={() => setPaymentModal(false)} onPay={handlePaymentConfirm} />}
      {toast && <div className={`toast toast-${toast.type}`} role="status">{toast.type === 'success' ? null : null}<span>{toast.message}</span><button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification"><X size={15} /></button></div>}
    </div>;
}
