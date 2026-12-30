import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { PhonixeLogo } from './CadenceLogo.jsx';

const NAV_ITEMS = [
  { idx: 0, label: 'Stage' },
  { idx: 2, label: 'Studio' },
  { idx: 4, label: 'Metrics' },
  { idx: 6, label: 'Plans' },
];

export function Navbar({ dark = false, onJumpScene, onOpenAuth }) {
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
          className="inline-flex items-center py-1 cursor-pointer"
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
              className={`text-[14px] font-medium cursor-pointer transition-colors duration-150 ${
                dark
                  ? 'text-[#C8BFAF] hover:text-[#F3EFE6]'
                  : 'text-[#4B4239] hover:text-[#161210]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className={`text-[14px] font-medium px-2 py-1.5 cursor-pointer btn-press ${
              dark ? 'text-[#C8BFAF] hover:text-[#F3EFE6]' : 'text-[#4B4239] hover:text-[#161210]'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('trial', 'Phonixe Studio')}
            className={`h-9 px-4 rounded-full text-[13px] font-medium cursor-pointer btn-press ${
              dark
                ? 'bg-[#F3EFE6] text-[#14110F] hover:bg-white'
                : 'bg-[#161210] text-white hover:bg-[#2C241E]'
            }`}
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
          className={`md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full cursor-pointer ${
            dark ? 'text-[#F3EFE6] hover:bg-white/10' : 'text-[#161210] hover:bg-black/5'
          }`}
        >
          {menuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav"
          className={`md:hidden border-b px-6 py-5 space-y-2 backdrop-blur-md ${
            dark
              ? 'bg-[#14110F]/96 border-[rgba(243,239,230,0.10)] text-[#F3EFE6]'
              : 'bg-[#F3EFE6]/96 border-[rgba(22,18,16,0.08)] text-[#161210]'
          }`}
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => { setMenuOpen(false); onJumpScene?.(item.idx); }}
              className="block w-full text-left py-2 text-[16px] font-medium cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-4 mt-2 border-t flex gap-3" style={{ borderColor: dark ? 'rgba(243,239,230,0.12)' : 'rgba(22,18,16,0.10)' }}>
            <button
              type="button"
              onClick={() => { setMenuOpen(false); onOpenAuth('signin'); }}
              className="flex-1 h-10 rounded-full border text-[14px] font-medium cursor-pointer"
              style={{ borderColor: dark ? 'rgba(243,239,230,0.22)' : 'rgba(22,18,16,0.18)' }}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => { setMenuOpen(false); onOpenAuth('trial', 'Phonixe Studio'); }}
              className={`flex-1 h-10 rounded-full text-[14px] font-medium cursor-pointer ${
                dark ? 'bg-[#F3EFE6] text-[#14110F]' : 'bg-[#161210] text-[#F3EFE6]'
              }`}
            >
              Start trial
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
