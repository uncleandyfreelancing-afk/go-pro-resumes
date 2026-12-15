import { Check } from 'lucide-react';

export default function TemplateThumbnail({ template, selected, onClick, compact = false }) {
  return (
    <button
      type="button"
      className={`template-option ${selected ? 'is-selected' : ''} ${compact ? 'is-compact' : ''}`}
      onClick={onClick}
      aria-pressed={selected}
      aria-label={`Use ${template.name} template`}
    >
      <span className={`template-thumbnail thumbnail-${template.id}`} style={{ '--template-color': template.color }} aria-hidden="true">
        <span className="thumb-sample-line" />
        <span className="thumb-name" />
        <span className="thumb-contact" />
        <span className="thumb-section" />
        <span className="thumb-line line-long" />
        <span className="thumb-line line-medium" />
        <span className="thumb-section second" />
        <span className="thumb-line line-long" />
        <span className="thumb-line line-short" />
      </span>
      <span className="template-option-copy">
        <strong>{template.name}</strong>
        {!compact && <small>{template.description}</small>}
      </span>
      <span className="template-check"><Check size={12} strokeWidth={3} /></span>
    </button>
  );
}
