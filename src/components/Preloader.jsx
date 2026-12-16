import { useEffect, useState } from 'react';

export default function Preloader() {
  const [phase, setPhase] = useState('visible');

  useEffect(() => {
    let active = true;
    let timeout;

    function waitForPage() {
      if (document.readyState === 'complete') return Promise.resolve();
      return new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
    }

    Promise.all([waitForPage(), document.fonts?.ready || Promise.resolve()]).then(() => {
      if (!active) return;
      setPhase('exiting');
      timeout = window.setTimeout(() => setPhase('hidden'), 450);
    });

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, []);

  if (phase === 'hidden') return null;

  return (
    <div className={`preloader ${phase === 'exiting' ? 'is-exiting' : ''}`} role="status" aria-label="Loading Go Pro Resumes" aria-hidden={phase === 'exiting'}>
      <div className="preloader-inner">
        <div className="preloader-wordmark" data-text="GO PRO RESUMES"><span>GO PRO RESUMES</span></div>
        <p className="preloader-subtitle">BUILDING YOUR NEXT OPPORTUNITY</p>
        <div className="preloader-line" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}
