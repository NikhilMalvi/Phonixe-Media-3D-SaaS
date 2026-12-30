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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030A14]/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-[420px] vitrine-featured p-7 relative overflow-hidden">
        <span className="gold-crest" aria-hidden="true" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 w-9 h-9 rounded-full inline-flex items-center justify-center text-[#98A9C2] hover:text-[#F7F3E9] hover:bg-white/10 cursor-pointer"
        >
          <X size={18} strokeWidth={1.5} />
        </button>

        <div className="logo-glow inline-block">
          <PhonixeLogo birdOnly height={30} />
        </div>

        {submitted ? (
          <div className="mt-6 py-2">
            <div className="inline-flex items-center gap-2 text-[#57D6A3] font-medium text-[14px]">
              <CheckCircle2 size={18} strokeWidth={1.5} aria-hidden="true" />
              {isSignIn ? 'Check your inbox' : `${planName} reserved`}
            </div>
            <h2 id="auth-modal-title" className="font-display text-[28px] font-medium tracking-[-0.02em] text-[#F7F3E9] mt-2">
              {isSignIn ? 'Sign-in link sent' : 'Your workspace is ready'}
            </h2>
            <p className="text-[14px] leading-[1.6] text-[#CBD5E4] mt-2">
              {isSignIn
                ? `We dispatched a single-use link to ${email}. This is a landing page preview.`
                : `Preview invite prepared for ${workspace || 'your team'} on ${planName} at ${email}. No card charged.`}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full h-11 rounded-full bg-[#F0C65B] hover:bg-[#F7D884] text-[#081526] text-[14px] font-medium cursor-pointer btn-press"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <h2 id="auth-modal-title" className="font-display text-[28px] font-medium tracking-[-0.02em] text-[#F7F3E9]">
                {isSignIn ? 'Sign in to Phonixe' : `Start ${planName}`}
              </h2>
              <p className="text-[14px] text-[#CBD5E4] mt-1">
                {isSignIn ? 'Enter your work email to continue.' : '14 days free across 5 channels.'}
              </p>
            </div>
            {!isSignIn && (
              <div>
                <label htmlFor="workspace-input" className="block text-[13px] font-medium text-[#F7F3E9] mb-1.5">
                  Brand or agency name
                </label>
                <input
                  id="workspace-input"
                  type="text"
                  autoComplete="organization"
                  value={workspace}
                  onChange={(e) => setWorkspace(e.target.value)}
                  placeholder="Atelier Solis"
                  className="w-full h-11 px-4 rounded-[12px] bg-[#06101F]/75 border rule-sapphire text-[14px] text-[#F7F3E9] placeholder:text-[#98A9C2]"
                />
              </div>
            )}
            <div>
              <label htmlFor="email-input" className="block text-[13px] font-medium text-[#F7F3E9] mb-1.5">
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
                className="w-full h-11 px-4 rounded-[12px] bg-[#06101F]/75 border rule-sapphire text-[14px] text-[#F7F3E9] placeholder:text-[#98A9C2]"
              />
            </div>
            {isSignIn && (
              <div>
                <label htmlFor="password-input" className="block text-[13px] font-medium text-[#F7F3E9] mb-1.5">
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
                  className="w-full h-11 px-4 rounded-[12px] bg-[#06101F]/75 border rule-sapphire text-[14px] text-[#F7F3E9] placeholder:text-[#98A9C2]"
                />
              </div>
            )}
            {error && <p role="alert" className="text-[13px] font-medium text-[#F2CA66]">{error}</p>}
            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#F0C65B] hover:bg-[#F7D884] text-[#081526] text-[14px] font-medium cursor-pointer btn-press"
            >
              {isSignIn ? 'Sign in' : 'Create preview workspace'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
