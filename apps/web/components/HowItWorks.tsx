"use client";

import { useState } from "react";
import { Activity, Gamepad2, Pickaxe } from "lucide-react";

// "What travels between the pieces": four places, three kinds of traffic. Tap a flow to highlight it.

type Flow = "work" | "money" | "control";

const FLOWS: { id: Flow; label: string; color: string; icon: typeof Pickaxe; text: string }[] = [
  {
    id: "work",
    label: "Work",
    color: "#b9ff66",
    icon: Pickaxe,
    text: "Your computer sends its best guesses (called shares) to the pool. That's the only thing it sends there: no files, no personal data.",
  },
  {
    id: "money",
    label: "Money",
    color: "#7cf7c0",
    icon: Activity,
    text: "The pool pays Monero straight to your wallet address once your balance reaches its minimum payout. OneMining is never in this path, so it can't touch your coins.",
  },
  {
    id: "control",
    label: "Stats & control",
    color: "#ffce5c",
    icon: Gamepad2,
    text: "Every 10 seconds the agent reports hashrate and shares to your dashboard. Stop, start and settings travel back the other way, so your phone works as a remote.",
  },
];

type NodeKey = "computer" | "pool" | "dashboard" | "wallet";
type Layout = { w: number; h: number; box: { w: number; h: number }; at: Record<NodeKey, { x: number; y: number }> };

const NODE_TEXT: Record<NodeKey, { title: string; sub: string }> = {
  computer: { title: "Your computer", sub: "agent + XMRig" },
  pool: { title: "Mining pool", sub: "SupportXMR" },
  dashboard: { title: "Your dashboard", sub: "any phone or browser" },
  wallet: { title: "Your wallet", sub: "only you hold the keys" },
};

// Wide screens: a 2×2 square. Phones: one column, top to bottom, so text stays readable.
const WIDE: Layout = {
  w: 760,
  h: 390,
  box: { w: 200, h: 74 },
  at: { computer: { x: 150, y: 90 }, pool: { x: 610, y: 90 }, dashboard: { x: 150, y: 300 }, wallet: { x: 610, y: 300 } },
};
const TALL: Layout = {
  w: 360,
  h: 620,
  box: { w: 210, h: 70 },
  at: { dashboard: { x: 150, y: 60 }, computer: { x: 150, y: 230 }, pool: { x: 150, y: 400 }, wallet: { x: 150, y: 560 } },
};

// Each edge: from, to, flow, curve offset (so two-way traffic doesn't overlap).
const EDGES: { from: NodeKey; to: NodeKey; flow: Flow; bend: number; label: string }[] = [
  { from: "computer", to: "pool", flow: "work", bend: 0, label: "shares (guesses)" },
  { from: "pool", to: "wallet", flow: "money", bend: 0, label: "XMR payouts" },
  { from: "computer", to: "dashboard", flow: "control", bend: -26, label: "live stats" },
  { from: "dashboard", to: "computer", flow: "control", bend: -26, label: "stop / start" },
];

function edgePath(L: Layout, fromKey: NodeKey, toKey: NodeKey, bend: number) {
  const BOX = L.box;
  const a = L.at[fromKey];
  const b = L.at[toKey];
  // Leave from / arrive at the box edge facing the other box.
  const horizontal = Math.abs(a.y - b.y) < 1;
  const start = horizontal ? { x: a.x + (b.x > a.x ? BOX.w / 2 : -BOX.w / 2), y: a.y } : { x: a.x, y: a.y + (b.y > a.y ? BOX.h / 2 : -BOX.h / 2) };
  const end = horizontal ? { x: b.x + (b.x > a.x ? -BOX.w / 2 - 6 : BOX.w / 2 + 6), y: b.y } : { x: b.x, y: b.y + (b.y > a.y ? -BOX.h / 2 - 6 : BOX.h / 2 + 6) };
  const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
  // Perpendicular offset for the curve.
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy) || 1;
  const c = { x: mid.x + (-dy / len) * bend, y: mid.y + (dx / len) * bend };
  // Put the label on the outside of the curve (the side it bulges towards).
  const side: "start" | "middle" | "end" = horizontal ? "middle" : c.x >= mid.x ? "start" : "end";
  const label = horizontal ? { x: c.x, y: c.y - 12 } : { x: c.x + (bend === 0 ? 12 : side === "start" ? -2 : 2), y: c.y + 4 };
  return { d: `M${start.x},${start.y} Q${c.x},${c.y} ${end.x},${end.y}`, label, side };
}

export function FlowDiagram() {
  const [active, setActive] = useState<Flow>("work");
  const current = FLOWS.find((f) => f.id === active)!;
  return (
    <div className="card flow-card">
      <div className="flow-tabs" role="tablist" aria-label="Choose what to highlight">
        {FLOWS.map((f) => {
          const Icon = f.icon;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active === f.id}
              className={`flow-tab ${active === f.id ? "on" : ""}`}
              style={{ ["--flow" as string]: f.color }}
              onClick={() => setActive(f.id)}
            >
              <Icon size={15} /> {f.label}
            </button>
          );
        })}
      </div>

      <div className="flow-canvas force-dark">
        <Diagram layout={WIDE} active={active} className="flow-wide" />
        <Diagram layout={TALL} active={active} className="flow-tall" />
      </div>

      <p className="faint" style={{ textAlign: "center", fontSize: ".8rem", margin: ".7rem 0 0" }}>
        OneMining runs the dashboard only. It never receives or holds your coins.
      </p>
      <p className="flow-caption" style={{ ["--flow" as string]: current.color }}>
        <b>{current.label}:</b> {current.text}
      </p>
    </div>
  );
}

function Diagram({ layout: L, active, className }: { layout: Layout; active: Flow; className: string }) {
  const current = FLOWS.find((f) => f.id === active)!;
  return (
    <svg className={className} viewBox={`0 0 ${L.w} ${L.h}`} width="100%" role="img" aria-label={`Diagram: ${current.label} highlighted. ${current.text}`}>
          <defs>
            {FLOWS.map((f) => (
              <marker key={f.id} id={`arrow-${f.id}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill={f.color} />
              </marker>
            ))}
          </defs>

          {EDGES.map((e, i) => {
            const flow = FLOWS.find((f) => f.id === e.flow)!;
            const on = e.flow === active;
            const p = edgePath(L, e.from, e.to, e.bend);
            return (
              <g key={i} opacity={on ? 1 : 0.16} style={{ transition: "opacity .25s ease" }}>
                <path d={p.d} fill="none" stroke={flow.color} strokeWidth={on ? 3 : 2} strokeDasharray={e.flow === "control" ? "7 6" : undefined} markerEnd={`url(#arrow-${flow.id})`} className={on ? "flow-dash" : undefined} />
                <text x={p.label.x} y={p.label.y} textAnchor={p.side} fontSize="13" fontWeight="700" fill={flow.color}>
                  {e.label}
                </text>
              </g>
            );
          })}

          {(Object.keys(L.at) as NodeKey[]).map((key) => {
            const n = { ...L.at[key], ...NODE_TEXT[key] };
            const BOX = L.box;
            const lit = EDGES.some((e) => e.flow === active && (e.from === key || e.to === key));
            return (
              <g key={key} style={{ transition: "opacity .25s ease" }} opacity={lit ? 1 : 0.55}>
                <rect x={n.x - BOX.w / 2} y={n.y - BOX.h / 2} width={BOX.w} height={BOX.h} rx="16" fill="#0f1822" stroke={lit ? current.color : "#2a3746"} strokeWidth={lit ? 2 : 1.5} />
                <text x={n.x} y={n.y - 4} textAnchor="middle" fontSize="16" fontWeight="800" fill="#eef3f0">
                  {n.title}
                </text>
                <text x={n.x} y={n.y + 17} textAnchor="middle" fontSize="12" fill="#8aa0ad">
                  {n.sub}
                </text>
              </g>
            );
          })}

          {/* OneMining is not on the money path: say so on the diagram itself */}
          
        </svg>
  );
}

