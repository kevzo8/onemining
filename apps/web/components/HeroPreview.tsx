"use client";

import { BarChart3, ShieldCheck, Zap, Activity, Cpu, Wallet, Gauge, Bell, Power, BookOpen, Hammer, ArrowRight, Check, TrendingUp, Flame, Clock } from "lucide-react";
import { LineChart, BarChart, Donut } from "./Charts";

const HASH = [1800, 1950, 2100, 2050, 2350, 2400, 2280, 2450, 2400, 2520, 2480, 2400, 2380, 2460, 2500, 2400];

export function HeroPreview() {
  return (
    <div className="preview" aria-label="Sample dashboard preview">
      <div className="preview-top">
        <div className="row" style={{ gap: ".5rem" }}>
          <span className="dot dot-ok" /> <strong>Sample rig</strong> <span className="badge">RandomX</span>
        </div>
        <span className="badge badge-danger"><Power size={12} /> Kill switch</span>
      </div>

      <div className="preview-stats">
        <div><div className="stat-value" style={{ fontSize: "1.4rem" }}>2,400</div><div className="stat-label">H/s</div></div>
        <div><div className="stat-value" style={{ fontSize: "1.4rem" }}>3</div><div className="stat-label">Accepted</div></div>
        <div><div className="stat-value" style={{ fontSize: "1.4rem" }}>0</div><div className="stat-label">Rejected</div></div>
        <div><div className="stat-value" style={{ fontSize: "1.4rem" }}>55°C</div><div className="stat-label">Temp</div></div>
      </div>

      <div className="card" style={{ background: "var(--bg-2)", padding: ".8rem", borderRadius: 12 }}>
        <LineChart data={HASH} label="Hashrate" unit="" />
      </div>

      <div className="grid grid-2" style={{ gap: ".6rem" }}>
        <div className="card" style={{ background: "var(--bg-2)", padding: ".7rem", borderRadius: 12 }}>
          <BarChart label="shares" data={[{ name: "ok", value: 3 }, { name: "rej", value: 0, color: "var(--danger)" }]} />
        </div>
        <div className="card" style={{ background: "var(--bg-2)", padding: ".7rem", borderRadius: 12, display: "grid", placeItems: "center" }}>
          <Donut value={100} label="acceptance" sub="accepted" />
        </div>
      </div>

      <span className="badge badge-warn" style={{ alignSelf: "flex-start" }}>SAMPLE — not live, not income</span>
    </div>
  );
}

export const FEATURE_ICONS = { ShieldCheck, Zap, Activity, Cpu, Wallet, Gauge, Bell, Power, BookOpen, Hammer, BarChart3, TrendingUp, Flame, Clock, Check, ArrowRight };
