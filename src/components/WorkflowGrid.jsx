import { memo, useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import {
  APPROVAL_THREAD,
  HEATMAP_DAYS,
  HEATMAP_SLOTS,
  HEATMAP_DATA,
  UTM_ROWS,
} from '../data/cadenceData.js';

const RATIOS = [
  { id: '9:16', label: '9:16', channel: 'Reels & TikTok', w: 94, h: 164 },
  { id: '4:5', label: '4:5', channel: 'Feed & LinkedIn', w: 128, h: 158 },
  { id: '1:1', label: '1:1', channel: 'Grid & X', w: 148, h: 148 },
  { id: '16:9', label: '16:9', channel: 'YouTube', w: 238, h: 134 },
];

const CRAFT_TABS = [
  { id: 'visual', label: 'Crops & Heatmap' },
  { id: 'review', label: 'Review & UTMs' },
];

/* Rich Midnight Sapphire → Royal Blue → Antique Brass → Burnished Gold → 24K Liquid Gold ramp */
function heatColor(level) {
  if (level === 0) return 'rgba(203, 213, 228, 0.08)';
  if (level === 1) return '#1B3D6B';
  if (level === 2) return '#2B5B8E';
  if (level === 3) return '#B88928';
  return '#F2CA66';
}

export const WorkflowGrid = memo(function WorkflowGrid() {
  const [tab, setTab] = useState('visual');
  const [ratio, setRatio] = useState('9:16');
  const [hoverCell, setHoverCell] = useState({ d: 3, s: 3 });
  const [copiedSlug, setCopiedSlug] = useState(null);

  const activeRatio = RATIOS.find((r) => r.id === ratio) || RATIOS[0];

  const handleCopy = (slug) => {
    setCopiedSlug(slug);
    navigator.clipboard?.writeText(`https://${slug}`).catch(() => {});
    setTimeout(() => setCopiedSlug((cur) => (cur === slug ? null : cur)), 1600);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center">
        <div
          className="inline-flex items-center p-1 rounded-full bg-[#06101F]/70 border rule-sapphire backdrop-blur-md"
          role="tablist"
          aria-label="Craft studio tools"
        >
          {CRAFT_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`h-8 px-5 rounded-full text-[13px] font-medium cursor-pointer btn-press ${
                tab === t.id ? 'bg-[#F0C65B] text-[#081526]' : 'text-[#CBD5E4] hover:text-[#F7F3E9]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'visual' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 vitrine p-6 md:p-7 flex flex-col justify-between gap-4 min-h-[364px] lg:h-[396px] relative overflow-hidden">
            <span className="gold-crest" aria-hidden="true" />
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="font-mono-num text-[11px] text-[#98A9C2] mb-1">01 · Aspect engine</p>
                <h3 className="font-display text-[26px] font-medium tracking-[-0.02em] leading-[1.1] text-[#F7F3E9]">
                  One master cut, four crops
                </h3>
                <p className="text-[13px] text-[#CBD5E4] mt-1">
                  Safe zones resize live so captions never collide with controls.
                </p>
              </div>
              <span className="font-mono-num text-[12px] text-[#F2CA66] shrink-0">
                {activeRatio.label} · {activeRatio.channel}
              </span>
            </div>

            <div className="h-[186px] flex items-center justify-center vitrine-inset">
              <div
                className="relative bg-[#0E2442] rounded-[12px] overflow-hidden shadow-[0_20px_42px_rgba(2,8,18,0.65)] transition-[width,height] duration-300"
                style={{
                  width: `${activeRatio.w}px`,
                  height: `${activeRatio.h}px`,
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div
                  className="absolute rounded-full bg-[#F2CA66]"
                  style={{ width: '62px', height: '62px', top: '22%', left: '54%', transform: 'translateX(-50%)' }}
                  aria-hidden="true"
                />
                <div
                  className="absolute bg-[#F7F3E9] rounded-[2px]"
                  style={{ width: '22px', height: '48px', bottom: '20%', left: '25%' }}
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 h-1/4 bg-[#050E1C]/88" aria-hidden="true" />
                <div className="absolute inset-2 border border-dashed border-[#F2CA66]/65 rounded-[7px] pointer-events-none" />
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Aspect ratio selector">
              {RATIOS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRatio(r.id)}
                  className={`h-8 px-3.5 rounded-full font-mono-num text-[12px] font-medium cursor-pointer btn-press ${
                    ratio === r.id ? 'bg-[#F0C65B] text-[#081526]' : 'bg-[#06101F]/65 border rule-subtle text-[#CBD5E4] hover:text-[#F7F3E9]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 vitrine p-6 md:p-7 flex flex-col justify-between min-h-[364px] lg:h-[396px] relative overflow-hidden">
            <span className="gold-crest" aria-hidden="true" />
            <div>
              <p className="font-mono-num text-[11px] text-[#98A9C2] mb-1">02 · Cadence timing</p>
              <h3 className="font-display text-[26px] font-medium tracking-[-0.02em] leading-[1.1] text-[#F7F3E9]">
                Peak send windows
              </h3>
              <p className="text-[13px] text-[#CBD5E4] mt-1">
                Trailing 90-day completion lift by hour.
              </p>

              <div className="mt-5">
                <div className="grid grid-cols-[34px_repeat(6,1fr)] gap-1.5 mb-1.5">
                  <span />
                  {HEATMAP_SLOTS.map((slot) => (
                    <span key={slot} className="font-mono-num text-[10px] text-[#98A9C2] text-center">
                      {slot.slice(0, 2)}
                    </span>
                  ))}
                </div>
                <div className="space-y-1.5">
                  {HEATMAP_DAYS.map((day, dIdx) => (
                    <div key={day} className="grid grid-cols-[34px_repeat(6,1fr)] gap-1.5 items-center">
                      <span className="font-mono-num text-[11px] text-[#98A9C2]">{day}</span>
                      {HEATMAP_DATA[dIdx].map((level, sIdx) => {
                        const focused = hoverCell.d === dIdx && hoverCell.s === sIdx;
                        return (
                          <button
                            key={`${day}-${sIdx}`}
                            type="button"
                            onMouseEnter={() => setHoverCell({ d: dIdx, s: sIdx })}
                            onFocus={() => setHoverCell({ d: dIdx, s: sIdx })}
                            aria-label={`${day} ${HEATMAP_SLOTS[sIdx]} activity level ${level} of 4`}
                            className={`h-6 rounded-[5px] cursor-pointer transition-transform duration-150 ${
                              focused ? 'scale-110 ring-2 ring-[#F7F3E9] ring-offset-1 ring-offset-[#0B1D36]' : ''
                            }`}
                            style={{ backgroundColor: heatColor(level) }}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t rule-sapphire flex items-center justify-between text-[12px]">
              <span className="text-[#CBD5E4]">
                {HEATMAP_DAYS[hoverCell.d]} ·{' '}
                <span className="font-mono-num text-[#F7F3E9]">{HEATMAP_SLOTS[hoverCell.s]}</span>
              </span>
              <span className="font-mono-num font-medium text-[#F2CA66]">
                {HEATMAP_DATA[hoverCell.d][hoverCell.s] === 4
                  ? 'Peak window'
                  : HEATMAP_DATA[hoverCell.d][hoverCell.s] === 3
                    ? 'Strong lift'
                    : 'Baseline'}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 vitrine p-6 md:p-7 min-h-[364px] lg:h-[396px] flex flex-col relative overflow-hidden">
            <span className="gold-crest" aria-hidden="true" />
            <div className="flex items-baseline justify-between pb-3 border-b rule-sapphire">
              <div>
                <p className="font-mono-num text-[11px] text-[#98A9C2] mb-0.5">01 · Approvals</p>
                <h3 className="font-display text-[25px] font-medium tracking-[-0.02em] text-[#F7F3E9]">
                  Frame-locked review thread
                </h3>
              </div>
              <span className="font-mono-num text-[11px] text-[#57D6A3] bg-[#57D6A3]/14 px-2.5 py-1 rounded-full">
                Locked v2
              </span>
            </div>
            <ol className="divide-y divide-[rgba(203,213,228,0.08)] max-h-[268px] overflow-y-auto slim-scroll pr-2 mt-1 flex-1">
              {APPROVAL_THREAD.map((c) => (
                <li key={c.id} className="py-3.5 grid grid-cols-[46px_1fr] gap-3 items-start">
                  <span className="font-mono-num text-[12px] text-[#F2CA66] pt-0.5">{c.time}</span>
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                      <span>
                        <span className="font-medium text-[#F7F3E9]">{c.author}</span>
                        <span className="text-[#98A9C2] ml-2">{c.role}</span>
                      </span>
                      <span className="font-mono-num text-[11px] text-[#98A9C2]">{c.badge}</span>
                    </div>
                    <p className="text-[13px] leading-[1.5] text-[#CBD5E4] mt-1">{c.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-6 vitrine p-6 md:p-7 min-h-[364px] lg:h-[396px] flex flex-col relative overflow-hidden">
            <span className="gold-crest" aria-hidden="true" />
            <div className="flex items-baseline justify-between pb-3 border-b rule-sapphire">
              <div>
                <p className="font-mono-num text-[11px] text-[#98A9C2] mb-0.5">02 · Attribution links</p>
                <h3 className="font-display text-[25px] font-medium tracking-[-0.02em] text-[#F7F3E9]">
                  Auto-tagged UTM links
                </h3>
              </div>
              <span className="font-mono-num text-[11px] text-[#98A9C2]">Click to copy</span>
            </div>
            <div className="overflow-x-auto flex-1 mt-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b rule-subtle text-[12px] text-[#98A9C2]">
                    <th className="py-2.5 pr-3 font-medium">Slot</th>
                    <th className="py-2.5 px-3 font-medium">Link</th>
                    <th className="py-2.5 px-3 font-medium text-right">Clicks</th>
                    <th className="py-2.5 pl-3 font-medium text-right">CTR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(203,213,228,0.08)]">
                  {UTM_ROWS.map((row) => (
                    <tr key={row.slug} className="text-[13px]">
                      <td className="py-4 pr-3 font-medium text-[#F7F3E9] whitespace-nowrap">{row.slot}</td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleCopy(row.slug)}
                          className="inline-flex items-center gap-1.5 font-mono-num text-[12px] text-[#F2CA66] hover:underline cursor-pointer"
                        >
                          {copiedSlug === row.slug ? (
                            <Check size={13} strokeWidth={1.75} className="text-[#57D6A3]" aria-hidden="true" />
                          ) : (
                            <Link2 size={13} strokeWidth={1.5} aria-hidden="true" />
                          )}
                          {copiedSlug === row.slug ? 'Copied' : row.slug}
                        </button>
                      </td>
                      <td className="py-4 px-3 font-mono-num text-right text-[#F7F3E9]">{row.clicks}</td>
                      <td className="py-4 pl-3 font-mono-num text-right text-[#57D6A3]">{row.ctr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
