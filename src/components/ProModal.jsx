import { useEffect } from 'react';

export function ProModal({
  open,
  title = 'Search Format Not Recognized',
  message,
  hint,
  onClose,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = event => {
      if (event.key === 'Escape' || event.key === 'Enter') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="luxa-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="luxa-modal-title"
    >
      <div className="luxa-modal-box" onClick={event => event.stopPropagation()}>
        <div className="luxa-modal-header">
          <div className="luxa-modal-badge" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>

          <div className="luxa-modal-heading">
            <span className="luxa-modal-kicker">Scan Explorer</span>
            <h3 id="luxa-modal-title">{title}</h3>
          </div>

          <button
            type="button"
            className="luxa-modal-x"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <p className="luxa-modal-text">{message}</p>

        {Array.isArray(hint) && hint.length > 0 && (
          <div className="luxa-modal-formats">
            <div className="luxa-modal-formats-title">Supported formats</div>
            <div className="luxa-modal-grid">
              {hint.map((item, index) => (
                <div key={index} className="luxa-modal-item">
                  <code>{item}</code>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="luxa-modal-footer">
          <button
            type="button"
            className="luxa-modal-confirm"
            onClick={onClose}
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
