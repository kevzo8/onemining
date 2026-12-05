import type { ReactNode } from "react";

// Picture versions of the mining analogies on the calculator page. Drawn as SVG on a dark "screen"
// panel so they read the same in light and dark mode. Live numbers are passed in, never hardcoded.

const C = {
  lime: "#b9ff66",
  mint: "#7cf7c0",
  amber: "#ffce5c",
  red: "#ff7a7a",
  slate: "#2a3746",
  slate2: "#3a4b5e",
  text: "#e6efe9",
  muted: "#8aa0ad",
};

function Panel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="analogy-art" role="img" aria-label={label}>
      <svg viewBox="0 0 280 140" width="100%" fontFamily="system-ui, sans-serif">
        {children}
      </svg>
    </div>
  );
}

function Ticket({ x, y, r = 0, o = 1, delay }: { x: number; y: number; r?: number; o?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`} opacity={o}>
      <g className={delay !== undefined ? "art-fly" : undefined} style={delay !== undefined ? { animationDelay: `${delay}s` } : undefined}>
        <rect x="-18" y="-10" width="36" height="20" rx="3" fill={C.lime} />
        <circle cx="-18" cy="0" r="3.5" fill="#0a1019" />
        <circle cx="18" cy="0" r="3.5" fill="#0a1019" />
        <line x1="-9" y1="0" x2="9" y2="0" stroke="#0a1019" strokeWidth="1.6" strokeDasharray="2 2" />
      </g>
    </g>
  );
}

function Laptop({ x, y, glow }: { x: number; y: number; glow?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {glow ? <ellipse cx="0" cy="8" rx="46" ry="34" fill={C.lime} opacity=".08" /> : null}
      <rect x="-32" y="-22" width="64" height="42" rx="5" fill="#111a24" stroke={C.slate2} strokeWidth="2" />
      <rect x="-26" y="-16" width="52" height="30" rx="2" fill="#0a1019" />
      <path d="M-20 4 l8 -6 l6 4 l8 -9 l8 5 l8 -6" fill="none" stroke={C.lime} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-40 22 h80 l-6 7 h-68 z" fill={C.slate2} />
    </g>
  );
}

function Person({ x, y, color = C.muted }: { x: number; y: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={color}>
      <circle cx="0" cy="-7" r="6" />
      <path d="M-11 9 a11 10 0 0 1 22 0 z" />
    </g>
  );
}

function Coin({ x, y, r = 14 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={C.lime} />
      <circle cx={x} cy={y} r={r - 3} fill="none" stroke="#0a1019" strokeOpacity=".35" strokeWidth="1.5" />
      <text x={x} y={y + r * 0.2} textAnchor="middle" fontSize={r * 0.56} fontWeight="900" fill="#0a1019" letterSpacing="-.02em">
        XMR
      </text>
    </g>
  );
}

/** The big idea: a lottery drum draws a winner every ~2 minutes; the prize is new coins. */
export function LotteryArt() {
  const balls = [
    [62, 70, C.lime], [80, 58, C.mint], [96, 74, C.amber], [74, 86, C.slate2], [90, 92, C.lime], [104, 60, C.slate2], [58, 92, C.mint],
  ] as const;
  return (
    <Panel label="A lottery drum full of guesses, drawing a winner every two minutes, who wins new Monero coins">
      <circle cx="82" cy="76" r="42" fill="#0f1822" stroke={C.slate2} strokeWidth="3" />
      <g className="art-spin" style={{ transformOrigin: "82px 76px" }}>
        {balls.map(([x, y, c], i) => (
          <circle key={i} cx={x} cy={y} r="7" fill={c} />
        ))}
      </g>
      <path d="M124 76 h16" stroke={C.slate2} strokeWidth="4" strokeLinecap="round" />
      <circle cx="142" cy="76" r="4" fill={C.slate2} />
      <path d="M58 118 h48 l6 10 h-60 z" fill={C.slate2} />
      {/* timer */}
      <g transform="translate(172 34)">
        <rect x="-28" y="-13" width="58" height="24" rx="12" fill="#0f1822" stroke={C.slate2} />
        <circle cx="-13" cy="-1" r="6" fill="none" stroke={C.mint} strokeWidth="1.6" />
        <path d="M-13 -4 v3 h2.5" stroke={C.mint} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <text x="9" y="3" textAnchor="middle" fontSize="10" fontWeight="700" fill={C.text}>2 min</text>
      </g>
      <path d="M160 82 q30 -2 46 -4" stroke={C.lime} strokeWidth="2" fill="none" strokeDasharray="4 4" />
      <path d="M204 72 l8 5 l-9 5" fill="none" stroke={C.lime} strokeWidth="2" strokeLinecap="round" />
      <Coin x={238} y={78} r={22} />
      <text x="238" y="122" textAnchor="middle" fontSize="10" fill={C.muted}>prize: new coins</text>
    </Panel>
  );
}

/** Hashrate: a computer filling in lottery tickets every second. */
export function TicketsArt() {
  return (
    <Panel label="A laptop printing lottery tickets: each ticket is one guess, called a hash">
      <Laptop x={58} y={72} glow />
      <Ticket x={118} y={66} r={-6} o={1} delay={0} />
      <Ticket x={162} y={58} r={4} o={0.85} delay={0.25} />
      <Ticket x={204} y={70} r={-3} o={0.65} delay={0.5} />
      <Ticket x={244} y={60} r={7} o={0.45} delay={0.75} />
      <text x="180" y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill={C.lime}>1 ticket = 1 hash (guess)</text>
      <text x="180" y="124" textAnchor="middle" fontSize="10" fill={C.muted}>H/s = tickets per second</text>
    </Panel>
  );
}

/** Network hashrate: your tickets are a tiny dot among everyone's. */
export function ShareArt({ oneIn }: { oneIn: number | null }) {
  const cols = 22;
  const rows = 7;
  const you = { c: 15, r: 3 };
  return (
    <Panel label="A grid of grey dots for everyone else's guesses with one green dot for yours">
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((__, c) => {
          const isYou = c === you.c && r === you.r;
          return <circle key={`${r}-${c}`} cx={21 + c * 11.3} cy={18 + r * 11.5} r={isYou ? 4.2 : 3.4} fill={isYou ? C.lime : C.slate} />;
        }),
      )}
      <circle cx={21 + you.c * 11.3} cy={18 + you.r * 11.5} r="9" fill="none" stroke={C.lime} strokeWidth="1.5" className="art-pulse" />
      <circle cx="26" cy="113" r="4" fill={C.lime} />
      <text x="35" y="117" fontSize="10" fill={C.text}>you</text>
      <circle cx="70" cy="113" r="4" fill={C.slate} />
      <text x="79" y="117" fontSize="10" fill={C.muted}>everyone else (each dot ≈ millions)</text>
      <text x="21" y="133" fontSize="10.5" fontWeight="700" fill={C.lime}>
        {oneIn ? `Today a laptop is 1 in ${Math.round(oneIn).toLocaleString("en-US")}` : "Your share = yours ÷ everyone's"}
      </text>
    </Panel>
  );
}

/** Block reward and time: a clock that pays out a prize every 2 minutes. */
export function JackpotArt({ reward }: { reward: number | null }) {
  const ticks = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
  return (
    <Panel label="A clock showing a draw every two minutes, next to a stack of coins as the prize">
      <circle cx="74" cy="66" r="40" fill="#0f1822" stroke={C.slate2} strokeWidth="3" />
      {ticks.map((a, i) => (
        <line key={i} x1={74 + Math.sin(a) * 33} y1={66 - Math.cos(a) * 33} x2={74 + Math.sin(a) * 37} y2={66 - Math.cos(a) * 37} stroke={C.muted} strokeWidth="2" />
      ))}
      <path d="M74 66 L74 29 A37 37 0 0 1 86 31 Z" fill={C.mint} opacity=".35" />
      <line x1="74" y1="66" x2="74" y2="38" stroke={C.text} strokeWidth="3" strokeLinecap="round" className="art-hand" style={{ transformOrigin: "74px 66px" }} />
      <circle cx="74" cy="66" r="4" fill={C.text} />
      <text x="74" y="124" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={C.mint}>a draw every 2 min</text>
      <text x="74" y="136" textAnchor="middle" fontSize="9.5" fill={C.muted}>= 720 a day</text>
      <path d="M128 66 h26" stroke={C.slate2} strokeWidth="2" strokeDasharray="4 4" />
      <path d="M152 60 l7 6 l-7 6" fill="none" stroke={C.slate2} strokeWidth="2" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <ellipse cx="212" cy={92 - i * 12} rx="30" ry="9" fill="#7fb846" />
          <ellipse cx="212" cy={88 - i * 12} rx="30" ry="9" fill={C.lime} />
        </g>
      ))}
      <Coin x={212} y={46} r={16} />
      <text x="212" y="124" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={C.lime}>
        {reward ? `prize ≈ ${reward.toFixed(2)} XMR` : "the prize per draw"}
      </text>
    </Panel>
  );
}

/** Pool: many people chip in tickets, one shared pot, prize split by share. */
export function PoolArt() {
  const people = [
    [44, 40], [44, 98], [100, 22], [180, 22], [236, 40], [236, 98],
  ] as const;
  return (
    <Panel label="Several people sending tickets into one shared pot, which splits each prize among them">
      {people.map(([x, y], i) => (
        <line key={`l${i}`} x1={x} y1={y} x2="140" y2="72" stroke={C.slate2} strokeWidth="1.6" strokeDasharray="3 4" />
      ))}
      <circle cx="140" cy="72" r="30" fill={C.lime} opacity=".12" />
      <Coin x={140} y={72} r={22} />
      {people.map(([x, y], i) => (
        <Person key={`p${i}`} x={x} y={y} color={i === 0 ? C.lime : C.muted} />
      ))}
      <text x="56" y="44" fontSize="9.5" fontWeight="700" fill={C.lime}>you</text>
      <text x="140" y="124" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={C.text}>everyone&apos;s guesses → one pot</text>
      <text x="140" y="136" textAnchor="middle" fontSize="9.5" fill={C.muted}>each win is split by how much you put in</text>
    </Panel>
  );
}

/** Watts: a mining laptop uses about as much power as an old light bulb. */
export function PowerArt() {
  return (
    <Panel label="An old-style light bulb next to a mining laptop: both use around 60 to 65 watts">
      <circle cx="64" cy="56" r="34" fill={C.amber} opacity=".12" className="art-pulse" />
      <path d="M64 24 a24 24 0 0 1 14 43 v9 h-28 v-9 a24 24 0 0 1 14 -43 z" fill={C.amber} />
      <path d="M57 50 l4 10 l3 -8 l3 8 l4 -10" fill="none" stroke="#7a5a00" strokeWidth="1.6" />
      <rect x="50" y="78" width="28" height="5" rx="2" fill={C.muted} />
      <rect x="52" y="85" width="24" height="5" rx="2" fill={C.muted} />
      <text x="64" y="112" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={C.amber}>old bulb ≈ 60 W</text>
      <text x="140" y="66" textAnchor="middle" fontSize="22" fontWeight="800" fill={C.muted}>≈</text>
      <Laptop x={214} y={58} />
      <g transform="translate(214 30)">
        <path d="M0 -14 c6 7 9 11 4 18 c3 -1 5 -4 5 -6 c3 6 0 13 -9 15 c-9 -2 -12 -9 -8 -15 c0 3 2 5 4 6 c-3 -7 0 -12 4 -18 z" fill={C.red} className="art-pulse" />
      </g>
      <text x="214" y="112" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={C.red}>mining laptop ≈ 65 W</text>
      <text x="140" y="132" textAnchor="middle" fontSize="9.5" fill={C.muted}>working flat out uses power, like a light left on all day</text>
    </Panel>
  );
}

/** $/kWh: the electricity meter and the bill. */
export function BillArt() {
  return (
    <Panel label="An electricity meter reading kilowatt-hours next to a bill that multiplies them by the price">
      <rect x="22" y="22" width="104" height="84" rx="10" fill="#0f1822" stroke={C.slate2} strokeWidth="2" />
      <text x="74" y="40" textAnchor="middle" fontSize="9" fill={C.muted}>ELECTRICITY METER</text>
      <rect x="34" y="48" width="80" height="26" rx="4" fill="#06090d" />
      <text x="74" y="66" textAnchor="middle" fontSize="15" fontWeight="700" fill={C.mint} fontFamily="ui-monospace, monospace">1.56 kWh</text>
      <text x="74" y="94" textAnchor="middle" fontSize="9" fill={C.muted}>per day at 65 W</text>
      <path d="M134 64 h14" stroke={C.slate2} strokeWidth="2" strokeDasharray="4 4" />
      <path d="M146 58 l7 6 l-7 6" fill="none" stroke={C.slate2} strokeWidth="2" />
      <path d="M164 16 h92 v104 l-8 -5 l-8 5 l-8 -5 l-8 5 l-8 -5 l-8 5 l-8 -5 l-8 5 l-8 -5 l-8 5 l-8 -5 z" fill="#e9efe9" />
      <text x="210" y="34" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0a1019">YOUR BILL</text>
      <line x1="174" y1="42" x2="246" y2="42" stroke="#0a1019" strokeOpacity=".2" />
      <text x="176" y="58" fontSize="9" fill="#33433b">kWh used</text>
      <text x="244" y="58" textAnchor="end" fontSize="9" fontWeight="700" fill="#0a1019">1.56</text>
      <text x="176" y="74" fontSize="9" fill="#33433b">× price</text>
      <text x="244" y="74" textAnchor="end" fontSize="9" fontWeight="700" fill="#0a1019">$0.07</text>
      <line x1="174" y1="82" x2="246" y2="82" stroke="#0a1019" strokeOpacity=".2" />
      <text x="176" y="98" fontSize="9.5" fontWeight="800" fill="#0a1019">per day</text>
      <text x="244" y="98" textAnchor="end" fontSize="10" fontWeight="800" fill="#c23434">$0.11</text>
      <text x="74" y="128" textAnchor="middle" fontSize="9.5" fill={C.muted}>1 kWh = 1,000 W for 1 hour</text>
    </Panel>
  );
}
