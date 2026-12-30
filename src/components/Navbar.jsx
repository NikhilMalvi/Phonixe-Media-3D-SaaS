import { memo, useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { PhonixeLogo } from './CadenceLogo.jsx';

const NAV_ITEMS = [
  { idx: 0, label: 'Stage' },
  { idx: 2, label: 'Studio' },
  { idx: 4, label: 'Metrics' },
  { idx: 6, label: 'Plans' },
];

export const Navbar = memo(function Navbar({ onJumpScene, onOpenAuth }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 bg-transparent">
      <div className="max-w-[1320px] mx-auto h-full px-6 md:px-10 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => onJumpScene?.(0)}
          className="inline-flex items-center py-1 cursor-pointer logo-glow"
          aria-label="Phonixe Media home"
        >
          <PhonixeLogo birdOnly height={30} />
        </button>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onJumpScene?.(item.idx)}
              className="text-[14px] font-medium cursor-pointer transition-colors duration-150 text-[#CBD5E4] hover:text-[#F7F3E9]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="text-[14px] font-medium px-2 py-1.5 cursor-pointer btn-press text-[#CBD5E4] hover:text-[#F7F3E9]"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('trial', 'Phonixe Studio')}
            className="h-9 px-4 rounded-full text-[13px] font-medium cursor-pointer btn-press bg-[#F0C65B] text-[#081526] hover:bg-[#F7D884]"
          >
            Start trial
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full cursor-pointer text-[#F7F3E9] hover:bg-white/10"
        >
          {menuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav"
          className="md:hidden border-b px-6 py-5 space-y-2 backdrop-blur-xl bg-[#071426]/95 border-[rgba(242,202,102,0.18)] text-[#F7F3E9]"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => { setMenuOpen(false); onJumpScene?.(item.idx); }}
              className="block w-full text-left py-2 text-[16px] font-medium cursor-pointer text-[#CBD5E4] hover:text-[#F7F3E9]"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-4 mt-2 border-t rule-sapphire flex gap-3">
            <button
              type="button"
              onClick={() => { setMenuOpen(false); onOpenAuth('signin'); }}
              className="flex-1 h-10 rounded-full border rule-sapphire text-[14px] font-medium cursor-pointer text-[#F7F3E9]"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => { setMenuOpen(false); onOpenAuth('trial', 'Phonixe Studio'); }}
              className="flex-1 h-10 rounded-full text-[14px] font-medium cursor-pointer bg-[#F0C65B] text-[#081526]"
            >
              Start trial
            </button>
          </div>
        </div>
      )}
    </header>
  );
});
