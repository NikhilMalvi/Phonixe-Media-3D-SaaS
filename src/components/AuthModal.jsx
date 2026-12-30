import { useEffect, useState, useRef } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { PhonixeLogo } from './CadenceLogo.jsx';

export function AuthModal({ open, mode = 'trial', planName = 'Phonixe Studio', onClose }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [workspace, setWorkspace] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSubmitted(false);
    const id = setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(id); window.removeEventListener('keydown', onKey); };
  }, [open, mode, onClose]);

  if (!open) return null;
  const isSignIn = mode === 'signin';

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@') || !trimmed.includes('.')) {
      setError('Enter a valid work email address.');
      return;
    }
    if (isSignIn && password.length < 6) {
      setError('Enter your password (at least 6 characters).');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14110F]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-[420px] bg-[#FAF7F1] rounded-[24px] p-7 shadow-gallery relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 w-9 h-9 rounded-full inline-flex items-center justify-center text-[#685E53] hover:text-[#161210] hover:bg-[#EAE3D5] cursor-pointer"
        >
          <X size={18} strokeWidth={1.5} />
        </button>

        <PhonixeLogo height={28} />

        {submitted ? (
          <div className="mt-6 py-2">
            <div className="inline-flex items-center gap-2 text-[#1A5C45] font-medium text-[14px]">
              <CheckCircle2 size={18} strokeWidth={1.5} aria-hidden="true" />
              {isSignIn ? 'Check your inbox' : `${planName} reserved`}
            </div>
            <h2 id="auth-modal-title" className="font-display text-[28px] font-medium tracking-[-0.02em] text-[#161210] mt-2">
              {isSignIn ? 'Sign-in link sent' : 'Your workspace is ready'}
            </h2>
            <p className="text-[14px] leading-[1.6] text-[#4B4239] mt-2">
              {isSignIn
                ? `We dispatched a single-use link to ${email}. This is a landing page preview.`
                : `Preview invite prepared for ${workspace || 'your team'} on ${planName} at ${email}. No card charged.`}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full h-11 rounded-full bg-[#161210] hover:bg-[#2C241E] text-[#F3EFE6] text-[14px] font-medium cursor-pointer btn-press"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <h2 id="auth-modal-title" className="font-display text-[28px] font-medium tracking-[-0.02em] text-[#161210]">
                {isSignIn ? 'Sign in to Phonixe' : `Start ${planName}`}
              </h2>
              <p className="text-[14px] text-[#4B4239] mt-1">
                {isSignIn ? 'Enter your work email to continue.' : '14 days free across 5 channels.'}
              </p>
            </div>
            {!isSignIn && (
              <div>
                <label htmlFor="workspace-input" className="block text-[13px] font-medium text-[#161210] mb-1.5">
                  Brand or agency name
                </label>
                <input
                  id="workspace-input"
                  type="text"
                  autoComplete="organization"
                  value={workspace}
                  onChange={(e) => setWorkspace(e.target.value)}
                  placeholder="Atelier Solis"
                  className="w-full h-11 px-4 rounded-[12px] bg-[#FAF7F1] border rule-light text-[14px] text-[#161210] placeholder:text-[#685E53]"
                />
              </div>
            )}
            <div>
              <label htmlFor="email-input" className="block text-[13px] font-medium text-[#161210] mb-1.5">
                Work email
              </label>
              <input
                ref={inputRef}
                id="email-input"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maya@ateliersolis.com"
                className="w-full h-11 px-4 rounded-[12px] bg-[#FAF7F1] border rule-light text-[14px] text-[#161210] placeholder:text-[#685E53]"
              />
            </div>
            {isSignIn && (
              <div>
                <label htmlFor="password-input" className="block text-[13px] font-medium text-[#161210] mb-1.5">
                  Password
                </label>
                <input
                  id="password-input"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full h-11 px-4 rounded-[12px] bg-[#FAF7F1] border rule-light text-[14px] text-[#161210] placeholder:text-[#685E53]"
                />
              </div>
            )}
            {error && <p role="alert" className="text-[13px] font-medium text-[#785312]">{error}</p>}
            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#161210] hover:bg-[#2C241E] text-[#F3EFE6] text-[14px] font-medium cursor-pointer btn-press"
            >
              {isSignIn ? 'Sign in' : 'Create preview workspace'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
