export function MiningIllustration() {
  return (
    <svg viewBox="0 0 480 300" role="img" aria-label="Simple illustration of a computer mining, sending shares to a pool, and receiving rewards to a wallet" className="illus">
      <defs>
        <linearGradient id="ill-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b9ff66" />
          <stop offset="1" stopColor="#7cf7c0" />
        </linearGradient>
      </defs>
      <g stroke="var(--border-2)" strokeWidth="2" fill="var(--panel)">
        <rect x="20" y="150" width="110" height="80" rx="10" />
        <rect x="30" y="130" width="90" height="16" rx="4" />
      </g>
      <circle cx="55" cy="195" r="7" fill="var(--accent)" />
      <rect x="78" y="186" width="34" height="8" rx="4" fill="var(--border-2)" />
      <path d="M85 150 v-14 h-8" stroke="var(--border-2)" strokeWidth="3" fill="none" />
      <g fill="var(--border-2)"><circle cx="75" cy="142" r="2" /></g>

      <g stroke="var(--border-2)" strokeWidth="2" fill="var(--panel)">
        <rect x="185" y="40" width="110" height="220" rx="14" />
      </g>
      <rect x="195" y="56" width="90" height="150" rx="8" fill="var(--bg-2)" stroke="var(--border)" />
      <text x="240" y="100" textAnchor="middle" fontSize="13" fill="var(--accent)" fontFamily="var(--font-mono, monospace)">POOL</text>
      <text x="240" y="122" textAnchor="middle" fontSize="10" fill="var(--muted)">shares →</text>
      <circle cx="240" cy="150" r="22" fill="none" stroke="url(#ill-g)" strokeWidth="4" />
      <text x="240" y="155" textAnchor="middle" fontSize="11" fill="var(--text)">2,400</text>
      <text x="240" y="190" textAnchor="middle" fontSize="9" fill="var(--muted)">H/s</text>
      <rect x="215" y="240" width="50" height="8" rx="4" fill="var(--border-2)" />

      <g stroke="var(--border-2)" strokeWidth="2" fill="var(--panel)">
        <rect x="350" y="120" width="110" height="100" rx="12" />
      </g>
      <rect x="362" y="135" width="86" height="55" rx="6" fill="var(--bg-2)" stroke="var(--border)" />
      <text x="405" y="166" textAnchor="middle" fontSize="11" fill="var(--ok)" fontFamily="var(--font-mono, monospace)">WALLET</text>
      <text x="405" y="183" textAnchor="middle" fontSize="9" fill="var(--muted)">reward</text>

      <g stroke="url(#ill-g)" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M130 190 C 160 190, 165 140, 185 140" />
        <path d="M295 140 C 320 140, 330 170, 350 170" />
      </g>
      <circle cx="185" cy="140" r="4" fill="var(--accent)" />
      <circle cx="350" cy="170" r="4" fill="var(--accent-2)" />
    </svg>
  );
}

export function PhoneMockup() {
  return (
    <svg viewBox="0 0 240 480" role="img" aria-label="Mobile app mockup showing a sample mining dashboard" className="phone">
      <rect x="4" y="4" width="232" height="472" rx="34" fill="var(--bg)" stroke="var(--border-2)" strokeWidth="3" />
      <rect x="96" y="14" width="48" height="8" rx="4" fill="var(--border-2)" />
      <rect x="14" y="34" width="212" height="418" rx="18" fill="var(--bg-2)" stroke="var(--border)" />
      <text x="28" y="62" fontSize="15" fontWeight="800" fill="var(--text)" fontFamily="var(--font-display, sans-serif)">OneMining</text>
      <circle cx="202" cy="57" r="5" fill="var(--ok)" />
      <g>
        <rect x="24" y="76" width="92" height="56" rx="10" fill="var(--panel)" stroke="var(--border)" />
        <rect x="124" y="76" width="92" height="56" rx="10" fill="var(--panel)" stroke="var(--border)" />
        <text x="36" y="100" fontSize="16" fontWeight="800" fill="var(--accent)">2.4k</text>
        <text x="36" y="116" fontSize="8" fill="var(--muted)">H/s</text>
        <text x="136" y="100" fontSize="16" fontWeight="800" fill="var(--text)">55°C</text>
        <text x="136" y="116" fontSize="8" fill="var(--muted)">temp</text>
      </g>
      <rect x="24" y="142" width="192" height="96" rx="10" fill="var(--panel)" stroke="var(--border)" />
      <polyline points="34,224 50,210 66,218 82,195 98,205 114,185 130,196 146,175 162,188 178,170 196,182 206,168" fill="none" stroke="url(#ill-g2)" strokeWidth="2" />
      <defs><linearGradient id="ill-g2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#b9ff66" /><stop offset="1" stopColor="#7cf7c0" /></linearGradient></defs>
      <g>
        <rect x="24" y="248" width="92" height="44" rx="10" fill="var(--panel)" stroke="var(--border)" />
        <rect x="124" y="248" width="92" height="44" rx="10" fill="var(--panel)" stroke="var(--border)" />
        <text x="36" y="275" fontSize="11" fill="var(--ok)">3 ok</text>
        <text x="136" y="275" fontSize="11" fill="var(--muted)">0 reject</text>
      </g>
      <rect x="24" y="304" width="192" height="44" rx="10" fill="rgba(255,122,122,.12)" stroke="rgba(255,122,122,.4)" />
      <text x="118" y="331" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--danger)">Kill switch</text>
      <rect x="24" y="360" width="192" height="40" rx="10" fill="rgba(185,255,102,.12)" stroke="rgba(185,255,102,.3)" />
      <text x="118" y="385" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">SAMPLE — not live</text>
      <rect x="96" y="444" width="48" height="5" rx="2.5" fill="var(--border-2)" />
    </svg>
  );
}
