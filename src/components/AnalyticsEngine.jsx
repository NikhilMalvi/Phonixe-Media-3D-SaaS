import { useState, useMemo } from 'react';
import { ANALYTICS_SERIES } from '../data/cadenceData.js';

const RANGES = ['30d', '90d', '12m'];

function rollValue(stat, progress) {
  const p = Math.max(0.25, Math.min(1, progress));
  if (p >= 0.99) return stat.value;
  const val = stat.raw * p;
  if (stat.decimals) return `${val.toFixed(stat.decimals)}${stat.suffix}`;
  return `${Math.round(val).toLocaleString('en-US')}${stat.suffix}`;
}

export function AnalyticsEngine({ revealProgress = 1 }) {
  const [range, setRange] = useState('30d');
  const [hoverIdx, setHoverIdx] = useState(null);
  const dataset = ANALYTICS_SERIES[range];

  const width = 760;
  const height = 225;
  const padL = 48;
  const padR = 20;
  const padT = 18;
  const padB = 30;

  const { currentPath, areaPath, basePath, points, yTicks, maxVal } = useMemo(() => {
    const all = [...dataset.current, ...dataset.baseline];
    const hi = Math.max(...all) * 1.12;
    const xStep = (width - padL - padR) / Math.max(dataset.labels.length - 1, 1);
    const toY = (v) => padT + (1 - v / hi) * (height - padT - padB);
    const toX = (i) => padL + i * xStep;

    const pts = dataset.current.map((val, i) => ({
      x: toX(i), y: toY(val), val, base: dataset.baseline[i], label: dataset.labels[i],
    }));

    const buildSmooth = (arr) => {
      if (arr.length < 2) return '';
      let d = `M ${toX(0)} ${toY(arr[0])}`;
      for (let i = 0; i < arr.length - 1; i++) {
        const cx = (toX(i) + toX(i + 1)) / 2;
        d += ` C ${cx} ${toY(arr[i])}, ${cx} ${toY(arr[i + 1])}, ${toX(i + 1)} ${toY(arr[i + 1])}`;
      }
      return d;
    };

    const cPath = buildSmooth(dataset.current);
    const bPath = buildSmooth(dataset.baseline);
    const aPath = `${cPath} L ${pts[pts.length - 1].x} ${height - padB} L ${pts[0].x} ${height - padB} Z`;
    const ticks = [0, 0.33, 0.66, 1].map((t) => ({ val: Math.round(hi * t), y: toY(hi * t) }));
    return { currentPath: cPath, areaPath: aPath, basePath: bPath, points: pts, yTicks: ticks, maxVal: hi };
  }, [dataset]);

  const activePoint = hoverIdx !== null ? points[hoverIdx] : points[points.length - 1];
  const fmt = (v) => (range === '12m' && v >= 1000 ? `${(v / 1000).toFixed(1)}M` : `${v}K`);

  return (
    <div className="espresso-band space-y-8">
      {/* Open editorial KPI strip — crisp fit inside 100svh deck */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pb-6 border-b rule-dark">
        {dataset.stats.map((stat) => (
          <div key={stat.label}>
            <p className="text-[12px] text-[#C8BFAF]">{stat.label}</p>
            <p className="font-display text-[clamp(1.9rem,3.2vw,2.85rem)] font-medium tracking-[-0.025em] leading-[1.04] text-[#F3EFE6] mt-1.5 tabular-nums">
              {rollValue(stat, revealProgress)}
            </p>
            <p className="font-mono-num text-[11px] text-[#67CFA4] mt-1">{stat.delta}</p>
          </div>
        ))}
      </div>

      {/* Main Curve (8 cols) + Ranked List (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-[25px] font-medium tracking-[-0.02em] text-[#F3EFE6]">
                Organic reach vs. baseline cadence
              </h3>
              <p className="text-[14px] text-[#C8BFAF] mt-1">
                {activePoint.label}:{' '}
                <span className="font-mono-num text-[#EAC773]">{fmt(activePoint.val)}</span>{' '}
                scheduled vs <span className="font-mono-num text-[#9E9382]">{fmt(activePoint.base)}</span> manual baseline
              </p>
            </div>

            <div className="inline-flex items-center p-1 rounded-full bg-[#26211D] self-start">
              {RANGES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => { setRange(r); setHoverIdx(null); }}
                  className={`h-8 px-4 rounded-full font-mono-num text-[12px] cursor-pointer btn-press ${
                    range === r ? 'bg-[#F3EFE6] text-[#14110F] font-medium' : 'text-[#9E9382] hover:text-[#F3EFE6]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto overflow-visible"
            role="img"
            aria-label={`Line chart of organic reach growth over ${range}`}
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="espressoGoldFade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EAC773" stopOpacity="0.26" />
                <stop offset="100%" stopColor="#EAC773" stopOpacity="0" />
              </linearGradient>
            </defs>
            {yTicks.map((tk) => (
              <g key={tk.val}>
                <line x1={padL} x2={width - padR} y1={tk.y} y2={tk.y} stroke="rgba(243,239,230,0.09)" strokeWidth="1" />
                <text x={padL - 8} y={tk.y + 4} textAnchor="end" fill="#9E9382" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  {tk.val === 0 ? '0' : fmt(tk.val)}
                </text>
              </g>
            ))}
            <path d={areaPath} fill="url(#espressoGoldFade)" opacity={Math.min(1, revealProgress * 1.15)} />
            <path d={basePath} fill="none" stroke="#5A5248" strokeWidth="1.75" strokeDasharray="4 4" />
            <path
              d={currentPath}
              fill="none"
              stroke="#EAC773"
              strokeWidth="2.5"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={Math.max(0, 1 - revealProgress)}
            />
            <line x1={activePoint.x} x2={activePoint.x} y1={padT} y2={height - padB} stroke="rgba(234,199,115,0.34)" strokeWidth="1" />
            <circle cx={activePoint.x} cy={activePoint.y} r="5.5" fill="#EAC773" stroke="#14110F" strokeWidth="2.5" />
            {points.map((pt, i) => (
              <g key={pt.label}>
                <text
                  x={pt.x}
                  y={height - 10}
                  textAnchor="middle"
                  fill={activePoint.label === pt.label ? '#F3EFE6' : '#9E9382'}
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {pt.label}
                </text>
                <rect
                  x={pt.x - (width - padL - padR) / points.length / 2}
                  y={padT}
                  width={(width - padL - padR) / points.length}
                  height={height - padT - padB + 20}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoverIdx(i)}
                  onClick={() => setHoverIdx(i)}
                />
              </g>
            ))}
          </svg>
          <p className="mt-4 font-mono-num text-[12px] text-[#9E9382]">
            Peak: {dataset.peakLabel} · scale {fmt(Math.round(maxVal))}
          </p>
        </div>

        <div className="lg:col-span-4 lg:pt-2">
          <h3 className="font-display text-[24px] font-medium text-[#F3EFE6]">Reach by channel</h3>
          <ul className="mt-7 space-y-6">
            {dataset.ranked.map((row, idx) => (
              <li key={row.channel}>
                <div className="flex items-baseline justify-between text-[14px]">
                  <span className="text-[#F3EFE6] font-medium">{row.channel}</span>
                  <span className="font-mono-num text-[13px] text-[#C8BFAF]">
                    {row.reach} <span className="text-[#67CFA4] ml-2">{row.delta}</span>
                  </span>
                </div>
                <div className="mt-2.5 h-[3px] w-full bg-[#26211D] rounded-full overflow-hidden">
                  <div
                    className="h-full origin-left rounded-full transition-[transform,width] duration-300"
                    style={{
                      width: `${row.share}%`,
                      transform: `scaleX(${Math.max(0.1, revealProgress)})`,
                      backgroundColor: idx === 0 ? '#EAC773' : '#73685A',
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
