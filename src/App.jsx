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

function mixHex(hexA, hexB, t) {
  const c = clamp(t, 0, 1);
  const p = (h, i) => parseInt(h.slice(i, i + 2), 16);
  const lc = (a, b) => Math.round(a + (b - a) * c);
  return `rgb(${lc(p(hexA, 1), p(hexB, 1))}, ${lc(p(hexA, 3), p(hexB, 3))}, ${lc(p(hexA, 5), p(hexB, 5))})`;
}

/**
 * Computes aligned in-place 3D deck transition style for scene i at global scroll progress p ∈ [0, 1].
 * Keeps each scene crisp & rock-solid at its plateau while cross-morphing in 3D depth on scroll —
 * giving the unmistakable feel of a locked viewport console rather than a scrolling document!
 */
function getScenePose(i, p, reducedMotion) {
  const center = i / LAST_IDX;
  const step = 1 / LAST_IDX;
  const u = (p - center) / step; // -1 incoming, 0 locked dead-center, +1 outgoing
  const absU = Math.abs(u);

  const isActive = absU < 0.52;
  // Velvety smoothstep fade curve: rock-solid plateau inside |u| <= 0.28, smooth dissolve out by 0.72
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
  const [darkAmt, setDarkAmt] = useState(0);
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

  // Live prefers-reduced-motion listener
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const fn = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);

  // Mount single continuous Three.js WebGLRenderer inside locked viewport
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
        onDarknessChange: (d) => setDarkAmt(d),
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

  // Native smooth scroll progress driver over the tall invisible #deck-track (800vh)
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

  // Jump effortlessly straight to any aligned scene index (0..7)
  const jumpToScene = useCallback((idx) => {
    const el = trackRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - window.innerHeight);
    const targetY = (clamp(idx, 0, LAST_IDX) / LAST_IDX) * max;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

  // Keyboard arrow navigation between scenes when not typing in an input/textarea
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
  const darkChrome = darkAmt > 0.35;
  const stageBg = mixHex('#F3EFE6', '#14110F', darkAmt);
  const inspectedChannel =
    CHANNELS.find((c) => c.id === (hoveredChannelId || activeChannelId)) || CHANNELS[0];

  // Drive live analytics curve progress smoothly when entering Scene 04
  const metricsLocal = clamp(1 - Math.abs(scrollP - 4 / LAST_IDX) / (0.85 / LAST_IDX), 0, 1);
  const analyticsReveal = reducedMotion ? 1 : clamp(metricsLocal * 1.45, 0.25, 1);

  const poses = SCENES.map((s) => getScenePose(s.idx, scrollP, reducedMotion));

  return (
    <div id="top" className="bg-[#F3EFE6] text-[#161210]">
      {/* Invisible tall native scroll driver — 8 full scenes = 800vh!
          The visual viewport stays completely locked in place while wheel/touch smoothly drives 3D + aligned scene cross-morphs. */}
      <div id="deck-track" ref={trackRef} className="relative h-[800vh] w-full" aria-hidden="true" />

      {/* FIXED LOCKED 100vw × 100svh CINEMA DECK */}
      <div
        className="fixed inset-0 z-10 overflow-hidden"
        style={{ backgroundColor: stageBg }}
      >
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

        {/* Fixed Minimal Top Navbar */}
        <Navbar dark={darkChrome} onJumpScene={jumpToScene} onOpenAuth={openAuth} />

        {/* Scene 00 — Symmetrical Hero (ONLY place showing full wide PHONIXE MEDIA logo lockup!) */}
        <section
          aria-hidden={!poses[0].isActive}
          className={`absolute inset-0 z-10 flex flex-col justify-between max-w-[1320px] mx-auto px-6 md:px-10 pt-20 pb-20 ${poses[0].isActive ? 'scene-entered' : ''}`}
          style={poses[0].style}
        >
          <div className={`text-center max-w-3xl mx-auto flex flex-col items-center ${poses[0].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="fade-slot" style={{ '--fade-delay': '40ms' }}>
              <PhonixeLogo height={44} />
            </div>
            <h1
              className="fade-slot font-display font-medium text-[#161210] text-[clamp(2.9rem,5.6vw,5rem)] leading-[0.98] tracking-[-0.025em] mt-3 text-balance"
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
                  className="h-11 px-6 rounded-full bg-[#161210] hover:bg-[#2C241E] text-[#F3EFE6] text-[14px] font-medium inline-flex items-center gap-2 cursor-pointer btn-press shadow-gallery-sm"
                >
                Start a campaign
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={toggleOrbit}
                aria-pressed={orbitMode}
                className={`h-11 px-5 rounded-full text-[14px] font-medium inline-flex items-center gap-2 cursor-pointer btn-press backdrop-blur-sm ${
                  orbitMode ? 'bg-[#DFB656] text-[#14110F]' : 'bg-[#FAF7F1]/85 border rule-light text-[#161210] hover:bg-[#FAF7F1]'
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
                  className="h-11 w-11 rounded-full bg-[#FAF7F1]/85 border rule-light inline-flex items-center justify-center text-[#161210] cursor-pointer btn-press"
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
                    className={`h-7 px-3 rounded-full text-[12px] font-medium cursor-pointer btn-press ${
                      sel ? 'bg-[#161210] text-[#F3EFE6]' : 'bg-[#FAF7F1]/80 text-[#4B4239] hover:bg-[#FAF7F1]'
                    }`}
                  >
                    {ch.name}
                  </button>
                );
              })}
              <span className="hidden sm:inline font-mono-num text-[12px] text-[#785312] ml-2">
                {inspectedChannel.name} · {inspectedChannel.metricValue}
              </span>
            </div>
          </div>
        </section>

        {/* Scene 01 — Direct (Espresso Dive Corridor around exact 3D logo bird) */}
        <section
          aria-hidden={!poses[1].isActive}
          className={`absolute inset-0 z-10 flex flex-col justify-end ${poses[1].isActive ? 'scene-entered' : ''}`}
          style={poses[1].style}
        >
          <div
            className="w-full pt-28 pb-24"
            style={{
              background: 'linear-gradient(to top, rgba(20,17,15,0.92) 0%, rgba(20,17,15,0.52) 60%, transparent 100%)',
            }}
          >
            <div className="max-w-[1320px] mx-auto px-6 md:px-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <p className="fade-slot inline-flex items-center gap-2 font-mono-num text-[12px] text-[#EAC773]" style={{ '--fade-delay': '40ms' }}>
                  <PhonixeLogo birdOnly height={16} />
                  <span>01 — Direct</span>
                </p>
                <h2 className="fade-slot font-display font-medium text-[#F3EFE6] text-[clamp(2.6rem,5.4vw,4.65rem)] leading-[0.99] tracking-[-0.025em] mt-2 max-w-2xl" style={{ '--fade-delay': '130ms' }}>
                  Every format aligned to one golden spine.
                </h2>
                <p className="fade-slot text-[15px] leading-[1.55] text-[#C8BFAF] mt-3 max-w-md" style={{ '--fade-delay': '220ms' }}>
                  Spin your wheel or use the chapter rail. The screen locks neatly into every frame while the logo bird guides you from launch to close.
                </p>
              </div>
              <button
                type="button"
                onClick={() => jumpToScene(2)}
                style={{ '--fade-delay': '280ms' }}
                className={`fade-slot ${poses[1].isActive ? 'pointer-events-auto' : 'pointer-events-none'} h-11 px-5 rounded-full bg-[#F3EFE6] text-[#14110F] hover:bg-white text-[14px] font-medium inline-flex items-center gap-2 self-start md:self-auto cursor-pointer btn-press`}
              >
                Open studio
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Scene 02 — Studio Workbench */}
        <section
          aria-hidden={!poses[2].isActive}
          className={`absolute inset-0 z-10 flex flex-col items-center justify-start lg:justify-end pb-20 pt-24 overflow-y-auto xl:overflow-hidden ${poses[2].isActive ? 'scene-entered' : ''}`}
          style={poses[2].style}
        >
          <div className={`w-full max-w-[1260px] px-6 md:px-10 ${poses[2].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="fade-slot text-center mb-4" style={{ '--fade-delay': '50ms' }}>
              <p className="inline-flex items-center gap-1.5 font-mono-num text-[11px] text-[#785312]">
                <PhonixeLogo birdOnly height={14} />
                <span>02 — Studio workbench</span>
              </p>
              <h2 className="font-display font-medium text-[#161210] text-[clamp(1.95rem,3.6vw,2.9rem)] tracking-[-0.02em] leading-[1.04] mt-0.5">
                Edit copy, shift slots, lock approvals.
              </h2>
            </div>
            <div className="fade-slot" style={{ '--fade-delay': '170ms' }}>
              <QueueWorkbench activeChannelId={activeChannelId} onChannelFocus={handleSelectChannel} />
            </div>
          </div>
        </section>

        {/* Scene 03 — Craft Details */}
        <section
          aria-hidden={!poses[3].isActive}
          className={`absolute inset-0 z-10 flex flex-col items-center justify-start lg:justify-end pb-20 pt-24 overflow-y-auto xl:overflow-hidden ${poses[3].isActive ? 'scene-entered' : ''}`}
          style={poses[3].style}
        >
          <div className={`w-full max-w-[1220px] px-6 md:px-10 ${poses[3].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="fade-slot text-center mb-4" style={{ '--fade-delay': '50ms' }}>
              <p className="inline-flex items-center gap-1.5 font-mono-num text-[11px] text-[#785312]">
                <PhonixeLogo birdOnly height={14} />
                <span>03 — Craft details</span>
              </p>
              <h2 className="font-display font-medium text-[#161210] text-[clamp(1.95rem,3.6vw,2.9rem)] tracking-[-0.02em] leading-[1.04] mt-0.5">
                Safe crops, send timing, review & UTM links.
              </h2>
            </div>
            <div className="fade-slot" style={{ '--fade-delay': '170ms' }}>
              <WorkflowGrid />
            </div>
          </div>
        </section>

        {/* Scene 04 — Metrics Vault */}
        <section
          aria-hidden={!poses[4].isActive}
          className={`absolute inset-0 z-10 flex flex-col items-center justify-end pb-20 pt-20 overflow-y-auto md:overflow-hidden ${poses[4].isActive ? 'scene-entered' : ''}`}
          style={poses[4].style}
        >
          <div className={`w-full max-w-[1240px] px-6 md:px-10 ${poses[4].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="fade-slot text-center mb-4" style={{ '--fade-delay': '50ms' }}>
              <p className="inline-flex items-center gap-1.5 font-mono-num text-[11px] text-[#EAC773]">
                <PhonixeLogo birdOnly height={14} />
                <span>04 — Reach & attribution</span>
              </p>
              <h2 className="font-display font-medium text-[#F3EFE6] text-[clamp(1.95rem,3.6vw,2.9rem)] tracking-[-0.02em] leading-[1.04] mt-0.5">
                Proof that organic craft moves revenue.
              </h2>
            </div>
            <div className="fade-slot bg-[#14110F]/92 backdrop-blur-sm rounded-[24px] p-6 md:p-8 border border-[rgba(243,239,230,0.10)]" style={{ '--fade-delay': '170ms' }}>
              <AnalyticsEngine revealProgress={analyticsReveal} />
            </div>
          </div>
        </section>

        {/* Scene 05 — Client Proof */}
        <section
          aria-hidden={!poses[5].isActive}
          className={`absolute inset-0 z-10 flex flex-col items-center justify-end pb-22 pt-20 overflow-y-auto md:overflow-hidden ${poses[5].isActive ? 'scene-entered' : ''}`}
          style={poses[5].style}
        >
          <div className={`w-full max-w-[1140px] px-6 md:px-10 ${poses[5].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="fade-slot bg-[#FAF7F1]/96 backdrop-blur-sm rounded-[28px] p-8 md:p-12 shadow-gallery" style={{ '--fade-delay': '60ms' }}>
              <p className="inline-flex items-center gap-1.5 font-mono-num text-[12px] text-[#785312]">
                <PhonixeLogo birdOnly height={15} />
                <span>05 — Client note</span>
              </p>
              <blockquote className="fade-slot font-display font-medium text-[#161210] text-[clamp(2rem,4vw,3.4rem)] leading-[1.08] tracking-[-0.02em] mt-4 max-w-4xl" style={{ '--fade-delay': '150ms' }}>
                “Phonixe Media replaced a chaotic launch folder with one quiet room our founders open every Monday.”
              </blockquote>
              <p className="fade-slot mt-5 text-[14px] text-[#4B4239]" style={{ '--fade-delay': '210ms' }}>
                <span className="font-medium text-[#161210]">Nadia Okafor</span> · Brand Director, Atelier Solis
              </p>

              <div className="fade-slot mt-10 pt-7 border-t rule-light grid grid-cols-1 md:grid-cols-3 gap-8" style={{ '--fade-delay': '280ms' }}>
                {CUSTOMER_OUTCOMES.map((row) => (
                  <div key={row.company}>
                    <p className="font-display text-[23px] font-medium text-[#161210]">{row.company}</p>
                    <p className="text-[12px] text-[#685E53] mt-0.5">{row.sector}</p>
                    <p className="font-mono-num text-[17px] font-medium text-[#785312] mt-3">{row.outcome}</p>
                    <p className="font-mono-num text-[12px] text-[#1A5C45] mt-0.5">{row.metric}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Scene 06 — Plans */}
        <section
          aria-hidden={!poses[6].isActive}
          className={`absolute inset-0 z-10 flex flex-col items-center justify-end pb-20 pt-20 overflow-y-auto md:overflow-hidden ${poses[6].isActive ? 'scene-entered' : ''}`}
          style={poses[6].style}
        >
          <div className={`w-full max-w-[1220px] px-6 md:px-10 ${poses[6].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="fade-slot flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5" style={{ '--fade-delay': '50ms' }}>
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono-num text-[11px] text-[#785312]">
                  <PhonixeLogo birdOnly height={14} />
                  <span>06 — Plans</span>
                </p>
                <h2 className="font-display font-medium text-[#161210] text-[clamp(1.95rem,3.6vw,2.9rem)] tracking-[-0.02em] leading-[1.04] mt-0.5">
                  Simple pricing for flagship teams.
                </h2>
              </div>
              <div className="inline-flex items-center p-1 rounded-full bg-[#FAF7F1] shadow-gallery-sm self-start" role="group" aria-label="Billing interval">
                <button
                  type="button"
                  onClick={() => setBilling('monthly')}
                  className={`h-8 px-4 rounded-full text-[12px] font-medium cursor-pointer btn-press ${
                    billing === 'monthly' ? 'bg-[#161210] text-[#F3EFE6]' : 'text-[#4B4239]'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBilling('annual')}
                  className={`h-8 px-4 rounded-full text-[12px] font-medium cursor-pointer btn-press ${
                    billing === 'annual' ? 'bg-[#161210] text-[#F3EFE6]' : 'text-[#4B4239]'
                  }`}
                >
                  Annual <span className={`font-mono-num ml-1 ${billing === 'annual' ? 'text-[#EAC773]' : 'text-[#785312]'}`}>−20%</span>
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
                    className={`fade-slot rounded-[22px] p-6 flex flex-col justify-between ${
                      featured
                        ? 'bg-[#14110F] text-[#F3EFE6] shadow-espresso'
                        : 'bg-[#FAF7F1] text-[#161210] shadow-gallery'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-[25px] font-medium tracking-[-0.02em]">{plan.name}</h3>
                        {featured && <span className="font-mono-num text-[11px] text-[#EAC773]">Flagship</span>}
                      </div>
                      <p className={`text-[13px] leading-[1.5] mt-1.5 ${featured ? 'text-[#C8BFAF]' : 'text-[#4B4239]'}`}>
                        {plan.description}
                      </p>
                      <div className="mt-5 flex items-baseline gap-1">
                        <span className="font-display text-[46px] font-medium leading-none tracking-[-0.03em] tabular-nums">
                          ${price}
                        </span>
                        <span className={`text-[13px] ${featured ? 'text-[#9E9382]' : 'text-[#685E53]'}`}>/ month</span>
                      </div>
                      <ul className={`mt-5 pt-4 border-t space-y-2.5 text-[13px] ${featured ? 'rule-dark text-[#F3EFE6]' : 'rule-light text-[#2A231E]'}`}>
                        {plan.features.slice(0, 4).map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <Check size={15} strokeWidth={1.75} className={`shrink-0 mt-0.5 ${featured ? 'text-[#EAC773]' : 'text-[#785312]'}`} aria-hidden="true" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => openAuth('trial', plan.name)}
                      className={`mt-6 w-full h-11 rounded-full text-[13px] font-medium cursor-pointer btn-press ${
                        featured ? 'bg-[#DFB656] hover:bg-[#EED082] text-[#14110F]' : 'bg-[#161210] hover:bg-[#2C241E] text-[#F3EFE6]'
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

        {/* Scene 07 — Launch Finale & Compact Footer (logo bird icon only!) */}
        <footer
          aria-hidden={!poses[7].isActive}
          className={`espresso-band absolute inset-0 z-10 flex flex-col justify-between max-w-[1320px] mx-auto px-6 md:px-10 pt-24 pb-20 ${poses[7].isActive ? 'scene-entered' : ''}`}
          style={poses[7].style}
        >
          <div className="flex-1 flex items-center">
            <div className={`max-w-xl ${poses[7].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
              <p className="fade-slot inline-flex items-center gap-2 font-mono-num text-[12px] text-[#EAC773]" style={{ '--fade-delay': '40ms' }}>
                <PhonixeLogo birdOnly height={16} />
                <span>07 — Launch · 360° Complete</span>
              </p>
              <h2 className="fade-slot font-display font-medium text-[#F3EFE6] text-[clamp(2.8rem,5.4vw,4.7rem)] leading-[0.98] tracking-[-0.025em] mt-3" style={{ '--fade-delay': '130ms' }}>
                Launch next month in one afternoon.
              </h2>
              <p className="fade-slot text-[16px] leading-[1.55] text-[#C8BFAF] mt-4 max-w-md" style={{ '--fade-delay': '210ms' }}>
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
                  className="flex-1 h-12 px-5 rounded-full bg-[#1C1815] text-[14px] text-[#F3EFE6] placeholder:text-[#9E9382] border rule-dark"
                />
                <button
                  type="submit"
                  className="h-12 px-6 rounded-full bg-[#F3EFE6] hover:bg-white text-[#14110F] text-[14px] font-medium shrink-0 cursor-pointer btn-press"
                >
                  Start free trial
                </button>
              </form>
              {footerErr && <p role="alert" className="mt-2.5 text-[13px] text-[#EAC773]">{footerErr}</p>}
              {footerMsg && <p role="status" className="mt-2.5 text-[13px] text-[#67CFA4]">{footerMsg}</p>}
            </div>
          </div>

          <div className={`pt-6 border-t rule-dark flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${poses[7].isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div className="flex items-center gap-3">
              <PhonixeLogo birdOnly height={22} />
              <span className="text-[12px] text-[#9E9382]">© 2026 Phonixe Media</span>
            </div>
            <button
              type="button"
              onClick={() => jumpToScene(0)}
              className="font-mono-num text-[12px] text-[#EAC773] hover:text-[#F3EFE6] cursor-pointer text-left sm:text-right"
            >
              Back to 00 Stage ↑
            </button>
          </div>
        </footer>

        {/* Bottom Centered Locked Deck Progress Rail */}
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-24px)]">
          <div
            className={`relative flex items-center gap-1 px-2.5 h-10 rounded-full backdrop-blur-md shadow-gallery-sm overflow-x-auto ${
              darkChrome
                ? 'bg-[#1C1815]/95 text-[#C8BFAF] border border-[rgba(243,239,230,0.14)]'
                : 'bg-[#FAF7F1]/95 text-[#4B4239] border border-[rgba(22,18,16,0.10)]'
            }`}
          >
            {SCENES.map((s) => {
              const active = activeIdx === s.idx;
              return (
                <button
                  key={s.idx}
                  type="button"
                  onClick={() => jumpToScene(s.idx)}
                  aria-current={active ? 'true' : undefined}
                  className={`shrink-0 h-7 px-2.5 rounded-full text-[11px] font-medium cursor-pointer btn-press ${
                    active
                      ? darkChrome
                        ? 'bg-[#EAC773] text-[#14110F]'
                        : 'bg-[#161210] text-[#F3EFE6]'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <span className="font-mono-num mr-1 hidden sm:inline">{s.num}</span>
                  {s.label}
                </button>
              );
            })}
            <span
              className={`hidden md:inline shrink-0 pl-2 pr-1 font-mono-num text-[11px] ${
                darkChrome ? 'text-[#EAC773]' : 'text-[#785312]'
              }`}
            >
              {String(Math.round(scrollP * 100)).padStart(2, '0')}%
            </span>
          </div>
        </div>

        {/* Minimal Vertical Right-Edge Depth Track (shows 00 -> 07 progress silently) */}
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
                  backgroundColor: active
                    ? darkChrome ? '#EAC773' : '#785312'
                    : darkChrome ? 'rgba(243,239,230,0.22)' : 'rgba(22,18,16,0.16)',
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
