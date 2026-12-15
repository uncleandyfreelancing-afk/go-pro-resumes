import { useLayoutEffect, useRef, useState } from 'react';
import ResumeDocument from './ResumeDocument.jsx';

export default function ResumePreview({ resume, template, maxScale = 1, clipHeight, className = '' }) {
  const viewportRef = useRef(null);
  const documentRef = useRef(null);
  const [layout, setLayout] = useState({ scale: 0.75, height: 792, left: 0 });

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const document = documentRef.current;
    if (!viewport || !document) return;

    const update = () => {
      const available = viewport.clientWidth;
      if (!available) return;
      const scale = Math.min(available / 816, maxScale);
      const height = document.offsetHeight * scale;
      setLayout({ scale, height, left: Math.max(0, (available - 816 * scale) / 2) });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    observer.observe(document);
    return () => observer.disconnect();
  }, [resume, template, maxScale]);

  return (
    <div
      ref={viewportRef}
      className={`resume-preview-viewport ${clipHeight ? 'is-clipped' : ''} ${className}`}
      style={{ height: clipHeight || layout.height }}
    >
      <div
        className="resume-preview-scale"
        style={{ transform: `scale(${layout.scale})`, left: layout.left }}
      >
        <ResumeDocument ref={documentRef} resume={resume} template={template} />
      </div>
      {clipHeight && <div className="preview-fade" aria-hidden="true" />}
    </div>
  );
}
