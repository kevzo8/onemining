import { Activity, Cpu, Home, LayoutDashboard, Settings, Wallet } from "lucide-react";

// Product previews. They show an example rig (a laptop at 2.41 kH/s, the speed we measured on a real
// 16 GB laptop), and the earnings line is computed from the live network when available.

type Example = { xmrPerDay: number | null; usdPerDay: number | null };

const HASHRATE = [2.05, 2.21, 2.3, 2.26, 2.38, 2.41, 2.35, 2.44, 2.4, 2.46, 2.42, 2.39, 2.43, 2.41];

function Spark({ width = 260, height = 56 }: { width?: number; height?: number }) {
  const min = Math.min(...HASHRATE) - 0.1;
  const max = Math.max(...HASHRATE) + 0.05;
  const pts = HASHRATE.map((v, i) => [(i / (HASHRATE.length - 1)) * width, height - ((v - min) / (max - min)) * height]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9ff66" stopOpacity=".35" />
          <stop offset="1" stopColor="#b9ff66" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${width},${height} L0,${height} Z`} fill="url(#spark-fill)" />
      <path d={line} fill="none" stroke="#b9ff66" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function DashboardMock({ example }: { example: Example }) {
  return (
    <div className="mock-window" aria-label="Preview of the OneMining dashboard">
      <div className="mock-bar">
        <i /> <i /> <i />
        <span className="url">onemining.app/dashboard</span>
      </div>
      <div className="mock-body">
        <div className="row spread" style={{ marginBottom: ".8rem" }}>
          <strong style={{ fontSize: ".95rem" }}>Mining dashboard</strong>
          <span className="live-pill" style={{ fontSize: ".68rem" }}>
            <span className="pulse" /> 1 rig mining
          </span>
        </div>
        <div className="mini-stats">
          <div>
            <small>Hashrate</small>
            <b>2.41 kH/s</b>
          </div>
          <div>
            <small>Shares</small>
            <b>148 / 148</b>
          </div>
          <div>
            <small>XMR / day</small>
            <b>{example.xmrPerDay !== null ? example.xmrPerDay.toFixed(6) : "—"}</b>
          </div>
        </div>
        <div style={{ margin: ".8rem 0", padding: ".6rem .7rem .2rem", border: "1px solid var(--stroke)", borderRadius: 10 }}>
          <div className="row spread" style={{ fontSize: ".7rem", color: "var(--faint)" }}>
            <span>Hashrate · last 6 h</span>
            <span>avg 2.36 kH/s</span>
          </div>
          <Spark />
        </div>
        <div className="stack" style={{ gap: ".4rem" }}>
          <div className="rig-row">
            <span className="row" style={{ gap: ".45rem" }}>
              <span className="dot dot-ok" /> <b>Office laptop</b>
              <span className="faint">Ryzen 7 · 8 threads</span>
            </span>
            <span className="mono" style={{ color: "var(--accent)" }}>2.41 kH/s</span>
          </div>
          <div className="rig-row" style={{ opacity: 0.65 }}>
            <span className="row" style={{ gap: ".45rem" }}>
              <span className="dot dot-warn" /> <b>Home desktop</b>
              <span className="faint">stopped</span>
            </span>
            <span className="btn btn-primary btn-sm" style={{ padding: ".2rem .55rem", fontSize: ".68rem" }}>
              Start
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PhoneMock({ example }: { example: Example }) {
  const pct = 0.78;
  const r = 62;
  const c = 2 * Math.PI * r;
  return (
    <div className="phone-frame" aria-label="Preview of OneMining on a phone">
      <div className="phone-screen">
        <div className="phone-notch" />
        <div className="phone-status">
          <span>9:41</span>
          <span>●●● 5G</span>
        </div>
        <div className="row spread" style={{ marginTop: ".4rem" }}>
          <div>
            <div className="faint" style={{ fontSize: ".62rem" }}>Good evening</div>
            <strong style={{ fontSize: ".9rem" }}>Your rigs</strong>
          </div>
          <span className="live-pill" style={{ fontSize: ".58rem", padding: ".2rem .5rem .2rem .4rem" }}>
            <span className="pulse" /> Live
          </span>
        </div>

        <svg className="ring" viewBox="0 0 150 150" aria-hidden="true">
          <defs>
            <linearGradient id="ring-g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#b9ff66" />
              <stop offset="1" stopColor="#7cf7c0" />
            </linearGradient>
          </defs>
          <circle cx="75" cy="75" r={r} stroke="rgba(255,255,255,.07)" strokeWidth="10" fill="none" />
          <circle
            cx="75"
            cy="75"
            r={r}
            stroke="url(#ring-g)"
            strokeWidth="10"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${c * pct} ${c}`}
            transform="rotate(-90 75 75)"
          />
          <text x="75" y="72" textAnchor="middle" fontSize="22" fontWeight="800" fill="#eef3f0">
            2.41
          </text>
          <text x="75" y="90" textAnchor="middle" fontSize="10" fill="#8aa0ad">
            kH/s · 50% CPU
          </text>
        </svg>

        <div className="mini-stats" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div>
            <small>Today</small>
            <b style={{ fontSize: ".82rem" }}>{example.xmrPerDay !== null ? `${example.xmrPerDay.toFixed(5)} ɱ` : "—"}</b>
          </div>
          <div>
            <small>≈ USD</small>
            <b style={{ fontSize: ".82rem" }}>{example.usdPerDay !== null ? `$${example.usdPerDay.toFixed(3)}` : "—"}</b>
          </div>
        </div>

        <div className="rig-row" style={{ marginTop: ".6rem", fontSize: ".7rem" }}>
          <span className="row" style={{ gap: ".35rem" }}>
            <Cpu size={12} /> Office laptop
          </span>
          <span style={{ color: "var(--danger)", fontWeight: 700 }}>Stop</span>
        </div>
        <div className="rig-row" style={{ marginTop: ".4rem", fontSize: ".7rem" }}>
          <span className="row" style={{ gap: ".35rem" }}>
            <Activity size={12} /> Shares accepted
          </span>
          <span className="mono" style={{ color: "var(--ok)" }}>100%</span>
        </div>

        <div className="app-tab">
          <span className="on">
            <Home size={15} />
            Home
          </span>
          <span>
            <LayoutDashboard size={15} />
            Rigs
          </span>
          <span>
            <Wallet size={15} />
            Payouts
          </span>
          <span>
            <Settings size={15} />
            Settings
          </span>
        </div>
      </div>
    </div>
  );
}
