import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bold, Code, FileCode2, Italic, Link2, List, ListOrdered,
  MessageSquarePlus, Quote, Send, Star, Strikethrough, Undo2, X
} from 'lucide-react';
import { api } from './api';

type User = { id: string; name: string; email?: string; role: string };

export default function QuickFeedback({ user }: { user: User | null }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [slotsUsed, setSlotsUsed] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const location = useLocation();

  useEffect(() => {
    if (!open || !user || user.role !== 'student') return;
    api.get('/support/my-messages')
      .then(r => {
        const pendingFeedback = (r.data || []).filter((item: any) =>
          item.category === 'Feedback' && item.status === 'Pending'
        ).length;
        setSlotsUsed(Math.min(2, pendingFeedback));
      })
      .catch(() => {});
  }, [open, user?.id, user?.role]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (location.pathname === '/student/contact') return null;

  const slotsLeft = Math.max(0, 2 - slotsUsed);

  function applyFormat(prefix: string, suffix = '', placeholder = 'text') {
    const el = textareaRef.current;
    setHistory(prev => [...prev.slice(-19), message]);
    if (!el) {
      setMessage(prev => `${prev}${prefix}${placeholder}${suffix}`);
      return;
    }
    const start = el.selectionStart ?? message.length;
    const end = el.selectionEnd ?? message.length;
    const selected = message.slice(start, end) || placeholder;
    const next = message.slice(0, start) + prefix + selected + suffix + message.slice(end);
    setMessage(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + prefix.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  }

  function undo() {
    setHistory(prev => {
      if (prev.length === 0) return prev;
      setMessage(prev[prev.length - 1]);
      return prev.slice(0, -1);
    });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const trimmed = message.trim();
    if (trimmed.length < 10) {
      setError('Please write at least 10 characters so we know what to fix.');
      return;
    }
    if (slotsLeft <= 0) {
      setError('Both feedback slots are currently in review. They free up once our team reads them.');
      return;
    }
    setBusy(true);
    try {
      const subject = rating ? `Quick Feedback (${rating}/5 ★)` : 'Quick Feedback';
      await api.post('/support/messages', {
        subject,
        category: 'Feedback',
        rating: rating || undefined,
        message: trimmed
      });
      setSent(true);
      setMessage('');
      setRating(0);
      setHistory([]);
      setSlotsUsed(s => Math.min(2, s + 1));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not send feedback.');
    } finally {
      setBusy(false);
    }
  }

  const activeRating = hoverRating || rating;

  return (
    <>
      <div className="floating-feedback">
        <button
          type="button"
          className="floating-feedback-btn"
          aria-label="Send feedback"
          title="Send feedback"
          onClick={() => {
            setOpen(true);
            setError('');
            setSent(false);
          }}
        >
          <MessageSquarePlus size={23} />
        </button>
      </div>

      {open && (
        <div
          className="feedback-modal-backdrop"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <section
            className="feedback-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-feedback-title"
            onClick={e => e.stopPropagation()}
          >
            <header className="feedback-modal-head">
              <div className="feedback-modal-title-group">
                <span className="feedback-modal-icon" aria-hidden="true">
                  <MessageSquarePlus size={19} />
                </span>
                <div>
                  <span className="eyebrow">FEEDBACK</span>
                  <h2 id="quick-feedback-title">Tell us what to fix</h2>
                </div>
              </div>
              <button
                type="button"
                className="feedback-modal-close"
                aria-label="Close feedback modal"
                onClick={() => setOpen(false)}
              >
                <X size={17} />
              </button>
            </header>

            {!user ? (
              <div className="feedback-modal-state">
                <p className="muted">Sign in to send feedback directly to the CodePrepX team.</p>
                <div className="feedback-modal-actions">
                  <button type="button" className="outline-button feedback-cancel" onClick={() => setOpen(false)}>Cancel</button>
                  <Link to="/login" className="primary-button feedback-submit" onClick={() => setOpen(false)}>Sign in</Link>
                </div>
              </div>
            ) : sent ? (
              <div className="feedback-modal-state">
                <p className="success-message">Thank you! Your feedback has been sent to the team.</p>
                <div className="feedback-modal-actions">
                  <button type="button" className="outline-button feedback-cancel" onClick={() => setOpen(false)}>Close</button>
                  <Link to="/student/messages" className="primary-button feedback-submit" onClick={() => setOpen(false)}>My messages</Link>
                </div>
              </div>
            ) : (
              <form className="feedback-modal-form" onSubmit={submit}>
                <div className="feedback-rating-card">
                  <span>
                    How is CodePrepX working out for you? <small>· optional</small>
                  </span>
                  <div className="feedback-stars" role="radiogroup" aria-label="Optional rating">
                    {[1, 2, 3, 4, 5].map(value => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={rating === value}
                        aria-label={`${value} star${value > 1 ? 's' : ''}`}
                        className={'feedback-star ' + (value <= activeRating ? 'active' : '')}
                        onMouseEnter={() => setHoverRating(value)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(current => (current === value ? 0 : value))}
                      >
                        <Star size={24} fill={value <= activeRating ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </div>
                </div>

                <p className="feedback-helper">
                  A bug, something confusing, or a feature you wish existed — it all lands in front of the team.
                </p>

                <div className="feedback-editor">
                  <div className="feedback-toolbar" role="toolbar" aria-label="Formatting">
                    <button type="button" title="Bold" onClick={() => applyFormat('**', '**', 'bold')}><Bold size={14} /></button>
                    <button type="button" title="Italic" onClick={() => applyFormat('_', '_', 'italic')}><Italic size={14} /></button>
                    <button type="button" title="Strikethrough" onClick={() => applyFormat('~~', '~~', 'strike')}><Strikethrough size={14} /></button>
                    <i className="feedback-sep" aria-hidden="true" />
                    <button type="button" title="Heading 2" onClick={() => applyFormat('\n## ', '', 'Heading')}>H2</button>
                    <button type="button" title="Heading 3" onClick={() => applyFormat('\n### ', '', 'Subheading')}>H3</button>
                    <i className="feedback-sep" aria-hidden="true" />
                    <button type="button" title="Bullet list" onClick={() => applyFormat('\n- ', '', 'item')}><List size={14} /></button>
                    <button type="button" title="Numbered list" onClick={() => applyFormat('\n1. ', '', 'item')}><ListOrdered size={14} /></button>
                    <button type="button" title="Quote" onClick={() => applyFormat('\n> ', '', 'quote')}><Quote size={14} /></button>
                    <i className="feedback-sep" aria-hidden="true" />
                    <button type="button" title="Inline code" onClick={() => applyFormat('`', '`', 'code')}><Code size={14} /></button>
                    <button type="button" title="Code block" onClick={() => applyFormat('\n```\n', '\n```\n', 'code')}><FileCode2 size={14} /></button>
                    <button type="button" title="Link" onClick={() => applyFormat('[', '](https://)', 'link')}><Link2 size={14} /></button>
                    <i className="feedback-sep" aria-hidden="true" />
                    <button type="button" title="Undo" disabled={history.length === 0} onClick={undo}><Undo2 size={14} /></button>
                  </div>
                  <textarea
                    ref={textareaRef}
                    required
                    minLength={10}
                    maxLength={2000}
                    rows={5}
                    placeholder="What happened, and what did you expect instead?"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                  />
                </div>

                <p className="feedback-slots-note">
                  {slotsLeft} of 2 slots left — you can send up to 2 at a time, and they free up once we have read them.
                </p>

                {error && <p className="form-error">{error}</p>}

                <div className="feedback-modal-actions">
                  <button type="button" className="outline-button feedback-cancel" onClick={() => setOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="primary-button feedback-submit" disabled={busy || slotsLeft <= 0}>
                    <Send size={15} />
                    {busy ? 'Sending...' : 'Send feedback'}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </>
  );
}
