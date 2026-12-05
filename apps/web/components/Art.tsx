// Hand-drawn SVG illustrations for the guide and home page. Crisp at any size, themed with CSS variables.

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#b9ff66" />
        <stop offset="1" stopColor="#7cf7c0" />
      </linearGradient>
      <radialGradient id={`${id}-glow`} cx=".5" cy=".5" r=".5">
        <stop offset="0" stopColor="#b9ff66" stopOpacity=".35" />
        <stop offset="1" stopColor="#b9ff66" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

const panel = { fill: "#0f1822", stroke: "rgba(255,255,255,.12)", strokeWidth: 1.5 };

/** Phone showing a wallet with a receive address and a paper seed backup. */
export function WalletArt({ size = 200 }: { size?: number }) {
  return (
    <svg viewBox="0 0 220 160" width={size} role="img" aria-label="A wallet app showing your receive address, with the seed phrase written on paper">
      <Defs id="wal" />
      <circle cx="80" cy="80" r="70" fill="url(#wal-glow)" />
      <rect x="50" y="14" width="70" height="132" rx="14" {...panel} />
      <rect x="58" y="30" width="54" height="10" rx="5" fill="rgba(255,255,255,.08)" />
      <circle cx="85" cy="66" r="15" fill="url(#wal-g)" />
      <text x="85" y="71" textAnchor="middle" fontSize="13" fontWeight="800" fill="#061016">ɱ</text>
      <rect x="58" y="90" width="54" height="22" rx="5" fill="rgba(185,255,102,.08)" stroke="rgba(185,255,102,.4)" />
      <text x="85" y="104" textAnchor="middle" fontSize="7" fill="#b9ff66" fontFamily="monospace">4A7q…f2Vx</text>
      <rect x="64" y="120" width="42" height="10" rx="5" fill="url(#wal-g)" />
      <g transform="rotate(-8 170 100)">
        <rect x="130" y="62" width="76" height="76" rx="6" fill="#efe9d8" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x="140" y={74 + i * 11} width={i % 2 ? 44 : 56} height="4" rx="2" fill="#8a8574" />
        ))}
      </g>
      <text x="168" y="154" textAnchor="middle" fontSize="8" fill="var(--faint)">seed on paper only</text>
    </svg>
  );
}

/** Browser dashboard with an "Add a rig" pairing code. */
// Shows an example code unless the real one is passed in (so it never contradicts the real code next to it).
export function PairArt({ size = 200, code = "K7P2-9QXM", expires = "9:41" }: { size?: number; code?: string; expires?: string }) {
  return (
    <svg viewBox="0 0 220 160" width={size} role="img" aria-label="The dashboard showing a one-time pairing code">
      <Defs id="pair" />
      <circle cx="110" cy="80" r="75" fill="url(#pair-glow)" />
      <rect x="20" y="20" width="180" height="120" rx="12" {...panel} />
      <rect x="20" y="20" width="180" height="20" rx="12" fill="rgba(255,255,255,.04)" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={34 + i * 10} cy="30" r="3" fill="rgba(255,255,255,.18)" />
      ))}
      <text x="110" y="68" textAnchor="middle" fontSize="9" fill="var(--muted)">Your pairing code</text>
      <rect x="50" y="76" width="120" height="30" rx="8" fill="rgba(185,255,102,.08)" stroke="url(#pair-g)" strokeWidth="1.5" />
      <text x="110" y="96" textAnchor="middle" fontSize="15" fontWeight="800" fill="#b9ff66" fontFamily="monospace" letterSpacing="2">{code}</text>
      <text x="110" y="124" textAnchor="middle" fontSize="8" fill="var(--faint)">expires in {expires}</text>
    </svg>
  );
}

/** Terminal running the agent. */
export function TerminalArt({ size = 200 }: { size?: number }) {
  return (
    <svg viewBox="0 0 220 160" width={size} role="img" aria-label="A terminal running the OneMining agent">
      <Defs id="term" />
      <circle cx="110" cy="80" r="75" fill="url(#term-glow)" />
      <rect x="16" y="22" width="188" height="116" rx="12" fill="#05080c" stroke="rgba(255,255,255,.12)" strokeWidth="1.5" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={30 + i * 10} cy="34" r="3" fill="rgba(255,255,255,.18)" />
      ))}
      <g fontFamily="monospace" fontSize="8.5">
        <text x="28" y="60" fill="#b9ff66">$ <tspan fill="#cfe3d8">node onemining-agent.mjs start</tspan></text>
        <text x="28" y="76" fill="#7cf7c0">✔ SHA-256 verified</text>
        <text x="28" y="90" fill="#7cf7c0">✔ XMRig 6.27.0 ready</text>
        <text x="28" y="104" fill="#cfe3d8">● mining 2.41 kH/s</text>
        <text x="28" y="118" fill="#5c6f7b">shares 12/12 accepted</text>
      </g>
      <rect x="135" y="98" width="6" height="9" fill="#b9ff66">
        <animate attributeName="opacity" values="1;0;1" dur="1.1s" repeatCount="indefinite" />
      </rect>
    </svg>
  );
}

/** CPU chip hashing, with a share flying to the pool. */
export function MiningArt({ size = 200 }: { size?: number }) {
  return (
    <svg viewBox="0 0 220 160" width={size} role="img" aria-label="Your processor computes hashes and sends shares to the pool">
      <Defs id="mine" />
      <circle cx="70" cy="80" r="62" fill="url(#mine-glow)" />
      <g>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} stroke="rgba(185,255,102,.5)" strokeWidth="2">
            <line x1={46 + i * 12} y1="38" x2={46 + i * 12} y2="48" />
            <line x1={46 + i * 12} y1="112" x2={46 + i * 12} y2="122" />
            <line x1="28" y1={56 + i * 12} x2="38" y2={56 + i * 12} />
            <line x1="102" y1={56 + i * 12} x2="112" y2={56 + i * 12} />
          </g>
        ))}
        <rect x="38" y="48" width="64" height="64" rx="10" {...panel} />
        <rect x="50" y="60" width="40" height="40" rx="6" fill="url(#mine-g)" />
        <text x="70" y="85" textAnchor="middle" fontSize="10" fontWeight="800" fill="#061016">CPU</text>
      </g>
      <path d="M118 80 C 145 60, 160 60, 182 72" stroke="url(#mine-g)" strokeWidth="2" fill="none" strokeDasharray="4 4">
        <animate attributeName="stroke-dashoffset" from="16" to="0" dur=".8s" repeatCount="indefinite" />
      </path>
      <circle r="5" fill="#b9ff66">
        <animateMotion dur="1.6s" repeatCount="indefinite" path="M118 80 C 145 60, 160 60, 182 72" />
      </circle>
      <rect x="170" y="62" width="40" height="40" rx="10" {...panel} />
      <text x="190" y="86" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--muted)">POOL</text>
      <text x="150" y="130" textAnchor="middle" fontSize="8" fill="var(--faint)">shares → pool</text>
    </svg>
  );
}

/** Pool paying out to your wallet. */
export function PayoutArt({ size = 200 }: { size?: number }) {
  return (
    <svg viewBox="0 0 220 160" width={size} role="img" aria-label="The pool pays XMR to your own wallet">
      <Defs id="pay" />
      <circle cx="150" cy="80" r="66" fill="url(#pay-glow)" />
      <rect x="14" y="56" width="50" height="50" rx="12" {...panel} />
      <text x="39" y="85" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--muted)">POOL</text>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle r="9" fill="url(#pay-g)">
            <animateMotion dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite" path="M64 81 Q 100 40 136 81" />
          </circle>
        </g>
      ))}
      <rect x="128" y="48" width="78" height="66" rx="14" {...panel} />
      <rect x="128" y="62" width="78" height="10" fill="rgba(185,255,102,.15)" />
      <text x="167" y="94" textAnchor="middle" fontSize="11" fontWeight="800" fill="#b9ff66">+0.0042</text>
      <text x="167" y="106" textAnchor="middle" fontSize="7" fill="var(--muted)">XMR received</text>
      <text x="110" y="140" textAnchor="middle" fontSize="8" fill="var(--faint)">paid straight to your own wallet</text>
    </svg>
  );
}

/** Shield with checksum check. */
export function ShieldArt({ size = 200 }: { size?: number }) {
  return (
    <svg viewBox="0 0 220 160" width={size} role="img" aria-label="The miner download is verified with SHA-256">
      <Defs id="sh" />
      <circle cx="110" cy="78" r="70" fill="url(#sh-glow)" />
      <path d="M110 20 L156 38 V78 C156 108 134 128 110 138 C86 128 64 108 64 78 V38 Z" {...panel} />
      <path d="M110 34 L144 47 V78 C144 100 128 116 110 124 C92 116 76 100 76 78 V47 Z" fill="url(#sh-g)" opacity=".16" />
      <path d="M92 80 L105 93 L130 66" stroke="url(#sh-g)" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x="110" y="154" textAnchor="middle" fontSize="8" fill="var(--faint)" fontFamily="monospace">sha256 ✓ matches official list</text>
    </svg>
  );
}

/** Node.js download. */
export function NodeArt({ size = 200 }: { size?: number }) {
  return (
    <svg viewBox="0 0 220 160" width={size} role="img" aria-label="Install Node.js, a free program the agent runs on">
      <Defs id="node" />
      <circle cx="110" cy="78" r="70" fill="url(#node-glow)" />
      <path d="M110 24 L156 50 V104 L110 130 L64 104 V50 Z" {...panel} />
      <path d="M110 40 L142 58 V96 L110 114 L78 96 V58 Z" fill="none" stroke="url(#node-g)" strokeWidth="3" />
      <text x="110" y="83" textAnchor="middle" fontSize="15" fontWeight="800" fill="#b9ff66" fontFamily="monospace">JS</text>
      <text x="110" y="150" textAnchor="middle" fontSize="8" fill="var(--faint)">nodejs.org · LTS · free</text>
    </svg>
  );
}
