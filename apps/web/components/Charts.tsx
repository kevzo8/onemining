const W = 640;
const H = 240;

type Pad = { l: number; r: number; t: number; b: number };
const DEF_PAD: Pad = { l: 44, r: 12, t: 12, b: 24 };

function scale(values: number[], pad: Pad, width: number, height: number) {
  const min = Math.min(...values, 0);
  const max = Math.max(...values);
  const span = max - min || 1;
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const n = values.length;
  return {
    x: (i: number) => pad.l + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW),
    y: (v: number) => pad.t + innerH - ((v - min) / span) * innerH,
    min,
    max,
    innerW,
    innerH,
  };
}

function fmtTick(n: number): string {
  if (Math.abs(n) >= 1000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`;
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

// Round clock times (every 5/10/15/30/60/120 min) that fit about 6 labels in the range.
function timeTicks(from: number, to: number): number[] {
  const steps = [5, 10, 15, 30, 60, 120, 240, 360].map((m) => m * 60_000);
  const step = steps.find((st) => (to - from) / st <= 6) ?? steps[steps.length - 1];
  const out: number[] = [];
  for (let t = Math.ceil(from / step) * step; t <= to; t += step) out.push(t);
  return out;
}

function fmtTime(ms: number): string {
  return new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function LineChart({
  data,
  label,
  unit = "",
  color = "var(--accent)",
  area = true,
  times,
}: {
  data: number[];
  label: string;
  unit?: string;
  color?: string;
  area?: boolean;
  /** Optional timestamps (ms), one per value: places points by time and draws a time axis. */
  times?: number[];
}) {
  // Room on the left for labels like "3.4k H/s", and below for the time axis.
  const pad = { ...DEF_PAD, l: unit.length > 2 ? 62 : DEF_PAD.l, b: times ? 30 : DEF_PAD.b };
  const s = scale(data, pad, W, H);
  const t0 = times?.[0] ?? 0;
  const tSpan = times ? times[times.length - 1] - t0 || 1 : 1;
  const xAt = (i: number) => (times ? pad.l + ((times[i] - t0) / tSpan) * s.innerW : s.x(i));
  const xTicks = times ? timeTicks(t0, t0 + tSpan) : [];
  const line = data.map((v, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${s.y(v).toFixed(1)}`).join(" ");
  const baseY = (H - pad.b).toFixed(1);
  const fillPath = `${line} L${xAt(data.length - 1).toFixed(1)},${baseY} L${xAt(0).toFixed(1)},${baseY} Z`;
  const gridY = [0, 0.25, 0.5, 0.75, 1].map((f) => pad.t + f * s.innerH);
  const ticks = [s.max, s.min + (s.max - s.min) * 0.5, s.min];
  const gid = `lc-${label.replace(/\W+/g, "")}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="chart" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {gridY.map((gy, i) => (
        <line key={i} x1={pad.l} y1={gy} x2={W - pad.r} y2={gy} stroke="var(--border)" strokeWidth="1" />
      ))}
      {ticks.map((t, i) => (
        <text key={i} x={pad.l - 6} y={s.y(t) + 3} textAnchor="end" className="chart-tick">{fmtTick(t)}{unit}</text>
      ))}
      {times && (
        <g>
          <line x1={pad.l} y1={H - pad.b} x2={W - pad.r} y2={H - pad.b} stroke="var(--muted, #8aa0ad)" strokeOpacity="0.6" strokeWidth="1" />
          {xTicks.map((t) => {
            const x = pad.l + ((t - t0) / tSpan) * s.innerW;
            return (
              <g key={t}>
                <line x1={x} y1={H - pad.b} x2={x} y2={H - pad.b + 4} stroke="var(--muted, #8aa0ad)" strokeOpacity="0.6" />
                <text x={x} y={H - pad.b + 17} textAnchor="middle" className="chart-tick">{fmtTime(t)}</text>
              </g>
            );
          })}
        </g>
      )}
      {area && <path d={fillPath} fill={`url(#${gid})`} stroke="none" />}
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {data.map((v, i) => (
        <circle key={i} cx={xAt(i)} cy={s.y(v)} r={i === data.length - 1 ? 3.5 : 0} fill={color} />
      ))}
    </svg>
  );
}

export function BarChart({
  data,
  label,
  unit = "",
}: {
  data: { name: string; value: number; color?: string }[];
  label: string;
  unit?: string;
}) {
  const pad = { l: 44, r: 12, t: 12, b: 28 };
  const max = Math.max(...data.map((d) => d.value), 1);
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const bw = Math.min(64, (innerW / data.length) * 0.55);
  const slot = innerW / data.length;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="chart" preserveAspectRatio="xMidYMid meet">
      {[0, 0.5, 1].map((f, i) => (
        <line key={i} x1={pad.l} y1={pad.t + (1 - f) * innerH} x2={W - pad.r} y2={pad.t + (1 - f) * innerH} stroke="var(--border)" />
      ))}
      <text x={pad.l - 6} y={pad.t + 3} textAnchor="end" className="chart-tick">{fmtTick(max)}{unit}</text>
      <text x={pad.l - 6} y={pad.t + innerH + 3} textAnchor="end" className="chart-tick">0</text>
      {data.map((d, i) => {
        const h = (d.value / max) * innerH;
        const x = pad.l + slot * i + (slot - bw) / 2;
        return (
          <g key={d.name}>
            <rect x={x} y={pad.t + innerH - h} width={bw} height={Math.max(1, h)} rx="3" fill={d.color ?? "var(--accent)"} />
            <text x={x + bw / 2} y={H - 9} textAnchor="middle" className="chart-tick">{d.name}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function Donut({ value, label, sub }: { value: number; label: string; sub?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 140 140" role="img" aria-label={label} className="chart donut">
      <circle cx="70" cy="70" r={r} fill="none" stroke="var(--panel-2)" strokeWidth="14" />
      <circle
        cx="70" cy="70" r={r} fill="none" stroke="var(--accent)" strokeWidth="14" strokeLinecap="round"
        strokeDasharray={`${(pct / 100) * c} ${c}`} transform="rotate(-90 70 70)"
      />
      <text x="70" y="68" textAnchor="middle" className="donut-value">{pct.toFixed(0)}%</text>
      {sub && <text x="70" y="86" textAnchor="middle" className="chart-tick">{sub}</text>}
    </svg>
  );
}

export function Sparkline({ data, color = "var(--accent)" }: { data: number[]; color?: string }) {
  const w = 120;
  const h = 32;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / span) * h}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="sparkline" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}
