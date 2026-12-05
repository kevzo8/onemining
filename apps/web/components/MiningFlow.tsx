"use client";

import { useState } from "react";

export type FlowNode = { id: string; title: string; detail: string; tag?: string };

const FLOW: FlowNode[] = [
  { id: "you", title: "You", detail: "Pick hardware you own. Accept it may not be profitable. Consent first.", tag: "start" },
  { id: "wallet", title: "Self-custody wallet", detail: "Official verified Monero wallet. Paper seed. You hold keys. Never share seed. Address only.", tag: "safe" },
  { id: "xmrig", title: "Verified miner (XMRig)", detail: "Official source only. Verify SHA-256. Your own antivirus allowlist. No silent admin. No hidden fees.", tag: "safe" },
  { id: "kit", title: "OneMining kit", detail: "Generates real xmrig.json + start/stop scripts. Nothing auto-executes. Kill switch.", tag: "app" },
  { id: "pool", title: "Pool", detail: "Trusted pool you pick. Small fee. Stratum + TLS. Min payout. Submit shares.", tag: "network" },
  { id: "hash", title: "Hashing", detail: "Your CPU solves RandomX puzzles + sends shares. Hashrate, temp, power measured.", tag: "work" },
  { id: "obs", title: "Observability", detail: "Charts + shares + alerts + audit + kill switch in OneMining.", tag: "app" },
  { id: "reward", title: "Rewards → your wallet", detail: "Pool pays your address. Self-custody. NOT guaranteed. Can be negative after electricity.", tag: "honest" },
  { id: "cost", title: "Electricity + heat", detail: "Real cost. Often exceeds rewards. Check honest profitability first.", tag: "honest" },
];

const APPMAP = [
  { name: "Home /", href: "/", what: "Overview + 'crypto mining for dummies' + visuals" },
  { name: "Start mining", href: "/start-mining", what: "3-step safe kit + where to get a Monero address + download kit" },
  { name: "Profitability", href: "/profit", what: "Interactive honest calculator + charts" },
  { name: "Dashboard", href: "/dashboard", what: "Live rigs from the agent: hashrate, shares, pool balance, remote stop" },
  { name: "Learn", href: "/learn", what: "From-zero education + honesty + safety + glossary" },
  { name: "Map", href: "/map", what: "This flow diagram + app map" },
];

export function MiningFlow() {
  const [active, setActive] = useState<string | null>(null);
  const W = 900;
  const H = 420;
  const pos: Record<string, { x: number; y: number }> = {
    you: { x: 70, y: 80 },
    wallet: { x: 70, y: 240 },
    kit: { x: 300, y: 160 },
    xmrig: { x: 300, y: 300 },
    pool: { x: 560, y: 160 },
    hash: { x: 560, y: 300 },
    obs: { x: 790, y: 160 },
    reward: { x: 790, y: 300 },
    cost: { x: 560, y: 60 },
  };

  const edges: [string, string][] = [
    ["you", "kit"], ["wallet", "xmrig"], ["kit", "xmrig"], ["kit", "pool"],
    ["xmrig", "hash"], ["pool", "hash"], ["hash", "pool"], ["pool", "reward"],
    ["hash", "obs"], ["obs", "hash"], ["hash", "cost"], ["reward", "wallet"],
  ];

  const tagColor: Record<string, string> = { start: "var(--accent-2)", safe: "var(--ok)", app: "var(--accent)", network: "var(--warn)", work: "var(--text)", honest: "var(--danger)" };

  function center(id: string) { const p = pos[id]; return { x: p.x + 70, y: p.y + 30 }; }

  const sel = FLOW.find((n) => n.id === active);

  return (
    <div>
      <div className="card" style={{ padding: ".75rem", overflowX: "auto" }}>
        <svg viewBox={`0 0 ${W} ${H}`} className="flowmap" role="img" aria-label="Crypto mining flow diagram">
          <defs>
            <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="var(--border-2)" /></marker>
          </defs>
          {edges.map(([a, b], i) => {
            const ca = center(a); const cb = center(b);
            return <line key={i} x1={ca.x} y1={ca.y} x2={cb.x} y2={cb.y} stroke="var(--border-2)" strokeWidth="1.5" markerEnd="url(#arrow)" />;
          })}
          {FLOW.map((n) => {
            const p = pos[n.id]; const isOn = active === n.id;
            return (
              <g key={n.id} onClick={() => setActive(isOn ? null : n.id)} style={{ cursor: "pointer" }}>
                <rect x={p.x} y={p.y} width={140} height={60} rx={12} fill={isOn ? "rgba(185,255,102,.10)" : "var(--panel-2)"} stroke={isOn ? tagColor[n.tag ?? "app"] : "var(--border-2)"} strokeWidth={isOn ? 2.5 : 1.5} />
                <text x={p.x + 70} y={p.y + 26} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--text)" fontFamily="var(--font-display, sans-serif)">{n.title}</text>
                <text x={p.x + 70} y={p.y + 45} textAnchor="middle" fontSize="9.5" fill="var(--muted)">{n.tag}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="card" style={{ marginTop: ".75rem" }}>
        <strong>{sel ? sel.title : "Tap any box"}</strong>
        <p className="muted" style={{ margin: ".4rem 0 0" }}>{sel ? sel.detail : "Click a step in the flow to see what it means. Everything is labeled honestly; nothing is fake mining or guaranteed income."}</p>
      </div>

      <h3 className="section-title" style={{ marginTop: "1.5rem" }}>Simple version</h3>
      <ol className="stack" style={{ paddingLeft: "1.2rem", margin: 0 }}>
        <li><strong>You</strong> (capable hardware, honest profit check, consent) →</li>
        <li><strong>verified miner (XMRig)</strong> + <strong>self-custody wallet</strong> + <strong>trusted pool</strong> →</li>
        <li><strong>OneMining kit</strong> generates config + start/stop (nothing auto-runs) →</li>
        <li>CPU <strong>hashes</strong>, sends <strong>shares</strong>, you watch the <strong>dashboard</strong> →</li>
        <li>Pool pays <strong>your address</strong>, minus fee, minus <strong>electricity</strong>. <strong>Often not profitable. Kill switch anytime. Not income. Not investment advice.</strong></li>
      </ol>
    </div>
  );
}
