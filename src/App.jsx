import { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, Check, Compass, RotateCcw } from 'lucide-react';
import { createPhonixeCinemaStage } from './three/PhonixeCinemaStage.js';
import { Navbar } from './components/Navbar.jsx';
import { QueueWorkbench } from './components/QueueWorkbench.jsx';
import { WorkflowGrid } from './components/WorkflowGrid.jsx';
import { AnalyticsEngine } from './components/AnalyticsEngine.jsx';
import { AuthModal } from './components/AuthModal.jsx';
import { PhonixeLogo } from './components/CadenceLogo.jsx';
import { CHANNELS, CUSTOMER_OUTCOMES, PRICING_PLANS } from './data/cadenceData.js';

const SCENES = [
  { idx: 0, num: '00', label: 'Stage' },
  { idx: 1, num: '01', label: 'Direct' },
  { idx: 2, num: '02', label: 'Studio' },
  { idx: 3, num: '03', label: 'Craft' },
  { idx: 4, num: '04', label: 'Metrics' },
  { idx: 5, num: '05', label: 'Proof' },
  { idx: 6, num: '06', label: 'Plans' },
  { idx: 7, num: '07', label: 'Launch' },
];

const LAST_IDX = SCENES.length - 1;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function getScenePose(i, p, reducedMotion) {
  const center = i / LAST_IDX;
  const step = 1 / LAST_IDX;
  const u = (p - center) / step;
  const absU = Math.abs(u);

  const isActive = absU < 0.52;
  const raw = absU <= 0.28 ? 1 : clamp(1 - (absU - 0.28) / 0.44, 0, 1);
  const opacity = raw * raw * (3 - 2 * raw);
  const visible = opacity > 0.01;

  if (reducedMotion || absU <= 0.02) {
    return {
      isActive,
      style: {
        opacity,
        visibility: visible ? 'visible' : 'hidden',
        pointerEvents: 'none',
        transform: 'translate3d(0, 0, 0) scale(1)',
      },
    };
  }

  const clampedU = clamp(u, -1, 1);
  const y = -clampedU * 28;
  const scale = clampedU < 0 ? 0.95 + (1 + clampedU) * 0.05 : 1 + clampedU * 0.04;
  const rotX = clampedU * -4;

  return {
    isActive,
    style: {
      opacity,
      visibility: visible ? 'visible' : 'hidden',
      pointerEvents: 'none',
      transform: `perspective(1400px) translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotateX(${rotX.toFixed(2)}deg)`,
    },
  };
}

export default function App() {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const trackRef = useRef(null);

  const [webglReady, setWebglReady] = useState(true);
  const [scrollP, setScrollP] = useState(0);
  const [activeChannelId, setActiveChannelId] = useState(null);
  const [hoveredChannelId, setHoveredChannelId] = useState(null);
  const [orbitMode, setOrbitMode] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [billing, setBilling] = useState('annual');
  const [footerEmail, setFooterEmail] = useState('');
  const [footerMsg, setFooterMsg] = useState('');
  const [footerErr, setFooterErr] = useState('');
  const [authModal, setAuthModal] = useState({
    open: false,
    mode: 'trial',
    planName: 'Phonixe Studio',
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const fn = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let controller = null;
    try {
      controller = createPhonixeCinemaStage({
        canvas,
        channels: CHANNELS,
        onSelectChannel: (cid) => setActiveChannelId(cid),
        onHoverChannel: (cid) => setHoveredChannelId(cid),
      });
      stageRef.current = controller;
    } catch {
      setWebglReady(false);
    }
    return () => {
      controller?.dispose();
      stageRef.current = null;
    };
  }, []);

  useEffect(() => {
    let raf = null;
    const sync = () => {
      const el = trackRef.current;
      if (!el) return;
      const max = Math.max(1, el.scrollHeight - window.innerHeight);
      const p = clamp(window.scrollY / max, 0, 1);
      setScrollP(p);
      stageRef.current?.setScrollProgress(p);
      raf = null;
    };
    const onScroll = () => {
      if (raf === null) raf = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', sync);
    };
  }, []);

  const jumpToScene = useCallback((idx) => {
    const el = trackRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - window.innerHeight);
    const targetY = (clamp(idx, 0, LAST_IDX) / LAST_IDX) * max;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || authModal.open) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        const cur = Math.round(scrollP * LAST_IDX);
        if (cur < LAST_IDX) {
          e.preventDefault();
          jumpToScene(cur + 1);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        const cur = Math.round(scrollP * LAST_IDX);
        if (cur > 0) {
          e.preventDefault();
          jumpToScene(cur - 1);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scrollP, jumpToScene, authModal.open]);

  const handleSelectChannel = useCallback((cid) => {
    setActiveChannelId(cid);
    stageRef.current?.setActiveChannel(cid);
  }, []);

  const toggleOrbit = () => {
    setOrbitMode((prev) => {
      const next = !prev;
      stageRef.current?.setOrbitMode(next);
      return next;
    });
  };

  const resetStage = () => {
    setOrbitMode(false);
    setActiveChannelId(null);
    stageRef.current?.setOrbitMode(false);
    stageRef.current?.resetView();
  };

  const openAuth = useCallback((mode = 'trial', planName = 'Phonixe Studio') => {
    setAuthModal({ open: true, mode, planName });
  }, []);

  const closeAuth = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  const handleFooterSubmit = (e) => {
    e.preventDefault();
    const val = footerEmail.trim();
    if (!val || !val.includes('@') || !val.includes('.')) {
      setFooterErr('Enter a valid work email address.');
      setFooterMsg('');
      return;
    }
    setFooterErr('');
    setFooterMsg(`Invite preview queued for ${val}.`);
    setFooterEmail('');
  };

  const activeIdx = Math.round(scrollP * LAST_IDX);
  const inspectedChannel =
    CHANNELS.find((c) => c.id === (hoveredChannelId || activeChannelId)) || CHANNELS[0];

  const metricsLocal = clamp(1 - Math.abs(scrollP - 4 / LAST_IDX) / (0.85 / LAST_IDX), 0, 1);
  const analyticsReveal = reducedMotion ? 1 : clamp(metricsLocal * 1.45, 0.25, 1);

  const poses = SCENES.map((s) => getScenePose(s.idx, scrollP, reducedMotion));

  return (
    <div id="top" className="bg-[#071426] text-[#F7F3E9]">
      {/* Invisible 800vh native scroll driver — visual viewport remains locked */}
      <div id="deck-track" ref={trackRef} className="relative h-[800vh] w-full" aria-hidden="true" />

      {/* FIXED LOCKED 100vw × 100svh CINEMA DECK — ONE continuous Imperial Midnight Sapphire world */}
      <div className="fixed inset-0 z-10 overflow-hidden sapphire-atmosphere">
        {/* Layer 0: Centered Continuous 3D Sculpted Metallic-Gold Phoenix */}
        <div className="absolute inset-0 z-0">
          {webglReady ? (
            <canvas ref={canvasRef} className="w-full h-full block" />
          ) : (
            <div className="h-full flex items-center justify-center">
              <PhonixeLogo birdOnly height={160} />
            </div>
          )}
        </div>

        {/* Fixed Minimal Top Navbar — unified sapphire + gold chrome */}
        <Navbar onJumpScene={jumpToScene} onOpenAuth={openAuth} />

        {/* Scene 00 — Symmetrical Hero (ONLY place showing full wide PHONIXE MEDIA lockup) */}
        <section
          aria-hidden={!poses[0].isActive}
          className={`absolute inset-0 z-10 flex flex-col justify-between max-w-[1320px] mx-auto px-6 md:px-10 pt-20 pb-20 ${poses[0].isActive ? 'scene-entered' : ''}`}
          style={poses[0].style}
        >
          <div className={`text-center max-w-3xl mx-auto flex flex-col items-center ${poses[0].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="fade-slot logo-glow" style={{ '--fade-delay': '40ms' }}>
              <PhonixeLogo height={44} />
            </div>
            <h1
              className="fade-slot font-display font-medium text-[#F7F3E9] text-[clamp(2.9rem,5.6vw,5rem)] leading-[0.98] tracking-[-0.025em] mt-3 text-balance"
              style={{ '--fade-delay': '130ms' }}
            >
              Social media, sculpted in motion.
            </h1>
          </div>

          <div className="flex-1 pointer-events-none" aria-hidden="true" />

          <div className={`fade-slot flex flex-col items-center gap-3 ${poses[0].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`} style={{ '--fade-delay': '220ms' }}>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openAuth('trial', 'Phonixe Studio')}
                className="h-11 px-6 rounded-full bg-[#F0C65B] hover:bg-[#F7D884] text-[#081526] text-[14px] font-medium inline-flex items-center gap-2 cursor-pointer btn-press shadow-[0_12px_32px_rgba(2,8,18,0.45)]"
              >
                Start a campaign
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={toggleOrbit}
                aria-pressed={orbitMode}
                className={`h-11 px-5 rounded-full text-[14px] font-medium inline-flex items-center gap-2 cursor-pointer btn-press backdrop-blur-md border ${
                  orbitMode
                    ? 'bg-[#F2CA66] text-[#081526] border-[#F2CA66]'
                    : 'bg-[#0B1D36]/65 border-[rgba(242,202,102,0.28)] text-[#F7F3E9] hover:bg-[#12294A]/85'
                }`}
              >
                <Compass size={14} strokeWidth={1.5} aria-hidden="true" />
                {orbitMode ? 'Dragging 3D' : 'Orbit 3D'}
              </button>
              {(orbitMode || activeChannelId) && (
                <button
                  type="button"
                  onClick={resetStage}
                  aria-label="Reset 3D camera"
                  className="h-11 w-11 rounded-full bg-[#0B1D36]/65 border rule-sapphire backdrop-blur-md inline-flex items-center justify-center text-[#F7F3E9] cursor-pointer btn-press"
                >
                  <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              {CHANNELS.map((ch) => {
                const sel = activeChannelId === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelectChannel(sel ? null : ch.id)}
                    className={`h-7 px-3 rounded-full text-[12px] font-medium cursor-pointer btn-press border backdrop-blur-sm ${
                      sel
                        ? 'bg-[#F0C65B] text-[#081526] border-[#F0C65B]'
                        : 'bg-[#0B1D36]/55 border-[rgba(203,213,228,0.14)] text-[#CBD5E4] hover:text-[#F7F3E9] hover:border-[rgba(242,202,102,0.35)]'
                    }`}
                  >
                    {ch.name}
                  </button>
                );
              })}
              <span className="hidden sm:inline font-mono-num text-[12px] text-[#F2CA66] ml-2">
                {inspectedChannel.name} · {inspectedChannel.metricValue}
              </span>
            </div>
          </div>
        </section>

        {/* Scene 01 — Direct (Deep Sapphire Dive Corridor) */}
        <section
          aria-hidden={!poses[1].isActive}
          className={`absolute inset-0 z-10 flex flex-col justify-end ${poses[1].isActive ? 'scene-entered' : ''}`}
          style={poses[1].style}
        >
          <div
            className="w-full pt-28 pb-24"
            style={{
              background: 'linear-gradient(to top, rgba(5,14,27,0.92) 0%, rgba(7,20,38,0.48) 58%, transparent 100%)',
            }}
          >
            <div className="max-w-[1320px] mx-auto px-6 md:px-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <p className="fade-slot inline-flex items-center gap-2 font-mono-num text-[12px] text-[#F2CA66]" style={{ '--fade-delay': '40ms' }}>
                  <PhonixeLogo birdOnly height={16} />
                  <span>01 — Direct</span>
                </p>
                <h2 className="fade-slot font-display font-medium text-[#F7F3E9] text-[clamp(2.6rem,5.4vw,4.65rem)] leading-[0.99] tracking-[-0.025em] mt-2 max-w-2xl" style={{ '--fade-delay': '130ms' }}>
                  Every format aligned to one golden spine.
                </h2>
                <p className="fade-slot text-[15px] leading-[1.55] text-[#CBD5E4] mt-3 max-w-md" style={{ '--fade-delay': '220ms' }}>
                  Spin your wheel or use the chapter rail. The screen locks neatly into every frame while the logo bird guides you from launch to close.
                </p>
              </div>
              <button
                type="button"
                onClick={() => jumpToScene(2)}
                style={{ '--fade-delay': '280ms' }}
                className={`fade-slot ${poses[1].isActive ? 'pointer-events-auto' : 'pointer-events-none'} h-11 px-5 rounded-full bg-[#F0C65B] text-[#081526] hover:bg-[#F7D884] text-[14px] font-medium inline-flex items-center gap-2 self-start md:self-auto cursor-pointer btn-press`}
              >
                Open studio
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Scene 02 — Studio Workbench (Unified Sapphire Glass 1240px frame) */}
        <section
          aria-hidden={!poses[2].isActive}
          className={`absolute inset-0 z-10 flex flex-col items-center justify-start lg:justify-end pb-20 pt-24 overflow-y-auto xl:overflow-hidden ${poses[2].isActive ? 'scene-entered' : ''}`}
          style={poses[2].style}
        >
          <div className={`w-full max-w-[1240px] px-6 md:px-10 ${poses[2].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="fade-slot text-center mb-5" style={{ '--fade-delay': '50ms' }}>
              <p className="inline-flex items-center gap-1.5 font-mono-num text-[11px] text-[#F2CA66]">
                <PhonixeLogo birdOnly height={14} />
                <span>02 — Studio workbench</span>
              </p>
              <h2 className="font-display font-medium text-[#F7F3E9] text-[clamp(2rem,3.4vw,2.75rem)] tracking-[-0.02em] leading-[1.04] mt-0.5">
                Edit copy, shift slots, lock approvals.
              </h2>
            </div>
            <div className="fade-slot" style={{ '--fade-delay': '170ms' }}>
              <QueueWorkbench activeChannelId={activeChannelId} onChannelFocus={handleSelectChannel} />
            </div>
          </div>
        </section>

        {/* Scene 03 — Craft Details (Unified Sapphire Glass Twin Panels) */}
        <section
          aria-hidden={!poses[3].isActive}
          className={`absolute inset-0 z-10 flex flex-col items-center justify-start lg:justify-end pb-20 pt-24 overflow-y-auto xl:overflow-hidden ${poses[3].isActive ? 'scene-entered' : ''}`}
          style={poses[3].style}
        >
          <div className={`w-full max-w-[1240px] px-6 md:px-10 ${poses[3].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="fade-slot text-center mb-4" style={{ '--fade-delay': '50ms' }}>
              <p className="inline-flex items-center gap-1.5 font-mono-num text-[11px] text-[#F2CA66]">
                <PhonixeLogo birdOnly height={14} />
                <span>03 — Craft details</span>
              </p>
              <h2 className="font-display font-medium text-[#F7F3E9] text-[clamp(2rem,3.4vw,2.75rem)] tracking-[-0.02em] leading-[1.04] mt-0.5">
                Safe crops, send timing, review & UTM links.
              </h2>
            </div>
            <div className="fade-slot" style={{ '--fade-delay': '170ms' }}>
              <WorkflowGrid />
            </div>
          </div>
        </section>

        {/* Scene 04 — Metrics Vault (Unified Sapphire Glass Vitrine) */}
        <section
          aria-hidden={!poses[4].isActive}
          className={`absolute inset-0 z-10 flex flex-col items-center justify-end pb-20 pt-20 overflow-y-auto md:overflow-hidden ${poses[4].isActive ? 'scene-entered' : ''}`}
          style={poses[4].style}
        >
          <div className={`w-full max-w-[1240px] px-6 md:px-10 ${poses[4].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="fade-slot text-center mb-5" style={{ '--fade-delay': '50ms' }}>
              <p className="inline-flex items-center gap-1.5 font-mono-num text-[11px] text-[#F2CA66]">
                <PhonixeLogo birdOnly height={14} />
                <span>04 — Reach & attribution</span>
              </p>
              <h2 className="font-display font-medium text-[#F7F3E9] text-[clamp(2rem,3.4vw,2.75rem)] tracking-[-0.02em] leading-[1.04] mt-0.5">
                Proof that organic craft moves revenue.
              </h2>
            </div>
            <div className="fade-slot vitrine p-6 md:p-8 relative overflow-hidden" style={{ '--fade-delay': '170ms' }}>
              <span className="gold-crest" aria-hidden="true" />
              <AnalyticsEngine revealProgress={analyticsReveal} />
            </div>
          </div>
        </section>

        {/* Scene 05 — Client Proof (Cohesive Sapphire Glass Editorial Split) */}
        <section
          aria-hidden={!poses[5].isActive}
          className={`absolute inset-0 z-10 flex flex-col items-center justify-end pb-20 pt-20 overflow-y-auto md:overflow-hidden ${poses[5].isActive ? 'scene-entered' : ''}`}
          style={poses[5].style}
        >
          <div className={`w-full max-w-[1240px] px-6 md:px-10 ${poses[5].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="fade-slot text-center mb-5" style={{ '--fade-delay': '50ms' }}>
              <p className="inline-flex items-center gap-1.5 font-mono-num text-[11px] text-[#F2CA66]">
                <PhonixeLogo birdOnly height={14} />
                <span>05 — Client proof</span>
              </p>
              <h2 className="font-display font-medium text-[#F7F3E9] text-[clamp(2rem,3.4vw,2.75rem)] tracking-[-0.02em] leading-[1.04] mt-0.5">
                Teams who traded chaos for calm.
              </h2>
            </div>

            <div className="fade-slot vitrine overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative" style={{ '--fade-delay': '150ms' }}>
              <span className="gold-crest" aria-hidden="true" />
              <div className="lg:col-span-7 p-8 md:p-11 flex flex-col justify-between">
                <div className="border-l-2 border-[#F2CA66] pl-6">
                  <blockquote className="font-display font-medium text-[#F7F3E9] text-[clamp(1.85rem,3.2vw,2.85rem)] leading-[1.12] tracking-[-0.02em]">
                    “Phonixe Media replaced a chaotic launch folder with one quiet room our founders open every Monday.”
                  </blockquote>
                </div>
                <div className="mt-8 pt-5 border-t rule-sapphire flex flex-wrap items-center justify-between gap-3 text-[13px]">
                  <div>
                    <p className="font-medium text-[#F7F3E9]">Nadia Okafor</p>
                    <p className="text-[#98A9C2] mt-0.5">Brand Director, Atelier Solis</p>
                  </div>
                  <span className="font-mono-num text-[11px] text-[#F2CA66]">4 channels · Q4 launch</span>
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#06101F]/48 border-t lg:border-t-0 lg:border-l rule-sapphire p-7 md:p-9 flex flex-col justify-center">
                <p className="font-mono-num text-[11px] text-[#98A9C2] pb-3 border-b rule-subtle">
                  Measured outcomes
                </p>
                <div className="divide-y divide-[rgba(203,213,228,0.08)]">
                  {CUSTOMER_OUTCOMES.map((row, idx) => (
                    <div key={row.company} className="py-5 first:pt-5 last:pb-1 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-mono-num text-[11px] text-[#98A9C2] mb-0.5">0{idx + 1}</p>
                        <p className="font-display text-[24px] font-medium leading-[1.1] text-[#F7F3E9]">
                          {row.company}
                        </p>
                        <p className="text-[12px] text-[#98A9C2] mt-1">{row.sector}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono-num text-[15px] font-medium text-[#F2CA66] tabular-nums">
                          {row.outcome}
                        </p>
                        <p className="font-mono-num text-[12px] text-[#57D6A3] mt-1 tabular-nums">
                          {row.metric}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Scene 06 — Plans (Unified Sapphire Glass Trio — zero jarring black/white clash) */}
        <section
          aria-hidden={!poses[6].isActive}
          className={`absolute inset-0 z-10 flex flex-col items-center justify-end pb-20 pt-20 overflow-y-auto md:overflow-hidden ${poses[6].isActive ? 'scene-entered' : ''}`}
          style={poses[6].style}
        >
          <div className={`w-full max-w-[1240px] px-6 md:px-10 ${poses[6].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="fade-slot flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5" style={{ '--fade-delay': '50ms' }}>
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono-num text-[11px] text-[#F2CA66]">
                  <PhonixeLogo birdOnly height={14} />
                  <span>06 — Plans</span>
                </p>
                <h2 className="font-display font-medium text-[#F7F3E9] text-[clamp(2rem,3.4vw,2.75rem)] tracking-[-0.02em] leading-[1.04] mt-0.5">
                  Simple pricing for flagship teams.
                </h2>
              </div>
              <div className="inline-flex items-center p-1 rounded-full bg-[#06101F]/70 border rule-sapphire backdrop-blur-md self-start" role="group" aria-label="Billing interval">
                <button
                  type="button"
                  onClick={() => setBilling('monthly')}
                  className={`h-8 px-4 rounded-full text-[12px] font-medium cursor-pointer btn-press ${
                    billing === 'monthly' ? 'bg-[#F0C65B] text-[#081526]' : 'text-[#CBD5E4] hover:text-[#F7F3E9]'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBilling('annual')}
                  className={`h-8 px-4 rounded-full text-[12px] font-medium cursor-pointer btn-press ${
                    billing === 'annual' ? 'bg-[#F0C65B] text-[#081526]' : 'text-[#CBD5E4] hover:text-[#F7F3E9]'
                  }`}
                >
                  Annual <span className={`font-mono-num ml-1 ${billing === 'annual' ? 'text-[#081526]' : 'text-[#F2CA66]'}`}>−20%</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
              {PRICING_PLANS.map((plan, pIdx) => {
                const price = billing === 'annual' ? plan.annual : plan.monthly;
                const featured = plan.recommended;
                return (
                  <article
                    key={plan.id}
                    style={{ '--fade-delay': `${130 + pIdx * 80}ms` }}
                    className={`fade-slot p-7 flex flex-col justify-between relative overflow-hidden ${
                      featured ? 'vitrine-featured' : 'vitrine'
                    }`}
                  >
                    {featured && <span className="gold-crest" aria-hidden="true" />}
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono-num text-[11px] text-[#98A9C2]">0{pIdx + 1}</span>
                        {featured && (
                          <span className="font-mono-num text-[11px] text-[#F2CA66] bg-[#F2CA66]/14 px-2.5 py-0.5 rounded-full">
                            Flagship
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-[28px] font-medium tracking-[-0.02em] mt-2 leading-[1.08] text-[#F7F3E9]">
                        {plan.name}
                      </h3>
                      <p className="text-[13px] leading-[1.5] mt-1.5 text-[#CBD5E4]">
                        {plan.description}
                      </p>
                      <div className="mt-6 flex items-baseline gap-1.5 text-[#F7F3E9]">
                        <span className="font-display text-[48px] font-medium leading-none tracking-[-0.025em] tabular-nums">
                          ${price}
                        </span>
                        <span className="text-[13px] text-[#98A9C2]">/ month</span>
                      </div>
                      <ul className="mt-5 pt-5 border-t rule-sapphire space-y-2.5 text-[13px] text-[#E4ECF7]">
                        {plan.features.slice(0, 4).map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <Check size={15} strokeWidth={1.75} className="shrink-0 mt-0.5 text-[#F2CA66]" aria-hidden="true" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => openAuth('trial', plan.name)}
                      className={`mt-7 w-full h-11 rounded-full text-[13px] font-medium cursor-pointer btn-press ${
                        featured
                          ? 'bg-[#F0C65B] hover:bg-[#F7D884] text-[#081526]'
                          : 'bg-[#17365F]/70 hover:bg-[#21487B] border rule-sapphire text-[#F7F3E9]'
                      }`}
                    >
                      {plan.cta}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Scene 07 — Launch Finale & Compact Footer */}
        <footer
          aria-hidden={!poses[7].isActive}
          className={`absolute inset-0 z-10 flex flex-col justify-between max-w-[1320px] mx-auto px-6 md:px-10 pt-24 pb-20 ${poses[7].isActive ? 'scene-entered' : ''}`}
          style={poses[7].style}
        >
          <div className="flex-1 flex items-center">
            <div className={`max-w-xl ${poses[7].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
              <p className="fade-slot inline-flex items-center gap-2 font-mono-num text-[12px] text-[#F2CA66]" style={{ '--fade-delay': '40ms' }}>
                <PhonixeLogo birdOnly height={16} />
                <span>07 — Launch · 360° Complete</span>
              </p>
              <h2 className="fade-slot font-display font-medium text-[#F7F3E9] text-[clamp(2.8rem,5.4vw,4.7rem)] leading-[0.98] tracking-[-0.025em] mt-3" style={{ '--fade-delay': '130ms' }}>
                Launch next month in one afternoon.
              </h2>
              <p className="fade-slot text-[16px] leading-[1.55] text-[#CBD5E4] mt-4 max-w-md" style={{ '--fade-delay': '210ms' }}>
                Start a 14-day preview with five channels, frame-locked approvals, and live attribution curves.
              </p>

              <form onSubmit={handleFooterSubmit} className="fade-slot mt-7 flex flex-col sm:flex-row gap-3 max-w-md" style={{ '--fade-delay': '290ms' }} noValidate>
                <label htmlFor="footer-email" className="sr-only">Work email address</label>
                <input
                  id="footer-email"
                  type="email"
                  autoComplete="email"
                  value={footerEmail}
                  onChange={(e) => setFooterEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="flex-1 h-12 px-5 rounded-full bg-[#0B1D36]/75 backdrop-blur-md text-[14px] text-[#F7F3E9] placeholder:text-[#98A9C2] border rule-sapphire"
                />
                <button
                  type="submit"
                  className="h-12 px-6 rounded-full bg-[#F0C65B] hover:bg-[#F7D884] text-[#081526] text-[14px] font-medium shrink-0 cursor-pointer btn-press"
                >
                  Start free trial
                </button>
              </form>
              {footerErr && <p role="alert" className="mt-2.5 text-[13px] text-[#F2CA66]">{footerErr}</p>}
              {footerMsg && <p role="status" className="mt-2.5 text-[13px] text-[#57D6A3]">{footerMsg}</p>}
            </div>
          </div>

          <div className={`pt-6 border-t rule-sapphire flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${poses[7].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="flex items-center gap-3">
              <PhonixeLogo birdOnly height={22} />
              <span className="text-[12px] text-[#98A9C2]">© 2026 Phonixe Media</span>
            </div>
            <button
              type="button"
              onClick={() => jumpToScene(0)}
              className="font-mono-num text-[12px] text-[#F2CA66] hover:text-[#F7F3E9] cursor-pointer text-left sm:text-right"
            >
              Back to 00 Stage ↑
            </button>
          </div>
        </footer>

        {/* Bottom Centered Locked Deck Progress Rail — unified sapphire glass */}
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-24px)]">
          <div className="relative flex items-center gap-1 px-2.5 h-10 rounded-full backdrop-blur-xl overflow-x-auto bg-[#071426]/80 text-[#CBD5E4] border border-[rgba(242,202,102,0.22)] shadow-[0_14px_38px_rgba(2,8,18,0.55)]">
            {SCENES.map((s) => {
              const active = activeIdx === s.idx;
              return (
                <button
                  key={s.idx}
                  type="button"
                  onClick={() => jumpToScene(s.idx)}
                  aria-current={active ? 'true' : undefined}
                  className={`shrink-0 h-7 px-2.5 rounded-full text-[11px] font-medium cursor-pointer btn-press ${
                    active ? 'bg-[#F0C65B] text-[#081526]' : 'opacity-80 hover:opacity-100 hover:text-[#F7F3E9]'
                  }`}
                >
                  <span className="font-mono-num mr-1 hidden sm:inline">{s.num}</span>
                  {s.label}
                </button>
              );
            })}
            <span className="hidden md:inline shrink-0 pl-2 pr-1 font-mono-num text-[11px] text-[#F2CA66]">
              {String(Math.round(scrollP * 100)).padStart(2, '0')}%
            </span>
          </div>
        </div>

        {/* Minimal Vertical Right-Edge Depth Track */}
        <div
          aria-hidden="true"
          className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-2 pointer-events-none"
        >
          {SCENES.map((s) => {
            const active = activeIdx === s.idx;
            return (
              <span
                key={s.idx}
                className="rounded-full transition-[height,background-color] duration-200"
                style={{
                  width: '3px',
                  height: active ? '22px' : '6px',
                  backgroundColor: active ? '#F2CA66' : 'rgba(203, 213, 228, 0.24)',
                }}
              />
            );
          })}
        </div>
      </div>

      <AuthModal
        open={authModal.open}
        mode={authModal.mode}
        planName={authModal.planName}
        onClose={closeAuth}
      />
    </div>
  );
}
