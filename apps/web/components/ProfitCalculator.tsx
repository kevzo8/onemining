"use client";

import { useMemo, useState } from "react";
import { breakEvenElectricity, dailyProfit, DEFAULT_SETTINGS, revenueOnCoin, type CoinNetwork } from "@onemining/core";
import { BarChart } from "./Charts";

const fmt = (n: number, d = 4) => (Number.isFinite(n) ? n.toFixed(d) : "?");
// Money with the sign before the dollar: -0.06 becomes "−$0.0600".
const usd = (n: number) => (Number.isFinite(n) && n < 0 ? "−$" + fmt(-n) : "$" + fmt(n));
const loss = { color: "var(--danger)" };

export type LiveNetwork = { hashrateHs: number; blockRewardXmr: number; blockTimeSec: number; priceUsd: number | null } | null;

const PRESETS = [
  // Rough typical figures for RandomX at full CPU; your dashboard shows your real number.
  { label: "Laptop · ~2.4 kH/s", hs: 2400, w: 65 },
  { label: "8-core desktop · ~8 kH/s", hs: 8000, w: 120 },
  { label: "16-core desktop · ~20 kH/s", hs: 20000, w: 200 },
];

export function ProfitCalculator({ live }: { live: LiveNetwork }) {
  const [hashrate, setHashrate] = useState(2400);
  const [unit, setUnit] = useState(1);
  const [powerW, setPowerW] = useState(65);
  const [electricity, setElectricity] = useState(DEFAULT_SETTINGS.electricity);
  const [poolFee, setPoolFee] = useState(0.6);
  const [networkHashrate, setNetworkHashrate] = useState(Math.round(live?.hashrateHs ?? 5_000_000_000));
  const [blockReward, setBlockReward] = useState(Number((live?.blockRewardXmr ?? 0.6).toFixed(4)));
  const [blockTime] = useState(live?.blockTimeSec ?? 120);
  const [priceUsd, setPriceUsd] = useState(Number((live?.priceUsd ?? 0).toFixed(2)));

  const hs = hashrate * unit;

  const result = useMemo(() => {
    const coin: CoinNetwork = {
      id: "USER",
      tag: "USER",
      name: "Monero",
      algorithm: "RandomX",
      blockTimeSec: blockTime,
      blockReward,
      nethashHs: networkHashrate,
      priceUsd,
    };
    const rev = revenueOnCoin(hs, coin);
    const profit = dailyProfit(rev.usdPerDay, powerW, { electricity, poolFee });
    const breakEven = breakEvenElectricity(rev.usdPerDay, powerW, poolFee);
    const monthly = profit.profit * 30;
    return { rev, profit, breakEven, monthly };
  }, [hs, powerW, electricity, poolFee, networkHashrate, blockReward, blockTime, priceUsd]);

  const profitable = result.profit.profit > 0;

  return (
    <div className="grid grid-2" style={{ alignItems: "start" }}>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Your computer</h3>
        <div className="row" style={{ gap: ".4rem", marginBottom: "1rem" }}>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={`btn btn-sm ${hs === preset.hs && powerW === preset.w ? "btn-primary" : "btn-ghost"}`}
              onClick={() => {
                setHashrate(preset.hs);
                setUnit(1);
                setPowerW(preset.w);
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="field">
          <label>Hashrate <a className="help-link" href="#what-is-hashrate">What&apos;s this?</a></label>
          <div className="row">
            <input className="input" type="number" min={0} value={hashrate} onChange={(e) => setHashrate(Number(e.target.value) || 0)} />
            <select className="select" style={{ maxWidth: 110 }} value={unit} onChange={(e) => setUnit(Number(e.target.value))}>
              <option value={1}>H/s</option>
              <option value={1000}>kH/s</option>
              <option value={1_000_000}>MH/s</option>
              <option value={1_000_000_000}>GH/s</option>
              <option value={1_000_000_000_000}>TH/s</option>
            </select>
          </div>
          <span className="faint" style={{ fontSize: ".8rem" }}>= {hs.toLocaleString()} H/s</span>
        </div>

        <div className="field">
          <label>Extra power while mining (W) <a className="help-link" href="#what-is-power">What&apos;s this?</a></label>
          <input className="input" type="number" min={0} value={powerW} onChange={(e) => setPowerW(Number(e.target.value) || 0)} />
        </div>

        <div className="field">
          <label>Electricity $/kWh — {electricity.toFixed(3)} <a className="help-link" href="#what-is-kwh">What&apos;s this?</a></label>
          <input className="range" type="range" min={0} max={1} step={0.005} value={electricity} onChange={(e) => setElectricity(Number(e.target.value))} />
        </div>

        <div className="field">
          <label>Pool fee % — {poolFee} <a className="help-link" href="#what-is-a-pool">What&apos;s this?</a></label>
          <input className="range" type="range" min={0} max={5} step={0.1} value={poolFee} onChange={(e) => setPoolFee(Number(e.target.value))} />
        </div>

        <hr className="hr" />
        <h3 style={{ marginBottom: ".25rem" }}>
          Monero network{" "}
          {live ? <span className="badge badge-ok">Live</span> : <span className="badge badge-warn">Enter values</span>}
        </h3>
        <p className="faint" style={{ fontSize: ".8rem", marginTop: 0 }}>
          {live ? "Filled in from today's network (SupportXMR) and price (CoinGecko). Change them to test scenarios." : "Live data is unavailable right now; enter today's values."}
        </p>

        <div className="field">
          <label>Network hashrate (H/s) <a className="help-link" href="#what-is-network-hashrate">What&apos;s this?</a></label>
          <input className="input" type="number" min={1} value={networkHashrate} onChange={(e) => setNetworkHashrate(Number(e.target.value) || 1)} />
        </div>
        <div className="field">
          <label>Block reward (XMR) · block time {blockTime}s <a className="help-link" href="#what-is-block-reward">What&apos;s this?</a></label>
          <input className="input" type="number" min={0} step={0.1} value={blockReward} onChange={(e) => setBlockReward(Number(e.target.value) || 0)} />
        </div>
        <div className="field">
          <label>XMR price (USD)</label>
          <input className="input" type="number" min={0} step={0.01} value={priceUsd} onChange={(e) => setPriceUsd(Number(e.target.value) || 0)} />
        </div>
      </div>

      <div className="stack">
        <div className="card">
          <div className="row spread" style={{ marginBottom: ".75rem" }}>
            <strong>Estimated result</strong>
            <span className={`badge ${profitable ? "badge-ok" : "badge-danger"}`}>{profitable ? "Profitable" : "Costs more than it earns"}</span>
          </div>
          <div className="grid grid-2">
            <div><div className={`stat-value ${profitable ? "grad-text" : ""}`} style={profitable ? undefined : loss}>{usd(result.profit.profit)}</div><div className="stat-label">Profit / day</div></div>
            <div><div className="stat-value" style={result.monthly < 0 ? loss : undefined}>{usd(result.monthly)}</div><div className="stat-label">Profit / month</div></div>
            <div><div className="stat-value">${fmt(result.profit.income)}</div><div className="stat-label">Revenue / day</div></div>
            <div><div className="stat-value">${fmt(result.profit.electricity)}</div><div className="stat-label">Electricity / day</div></div>
            <div><div className="stat-value">${fmt(result.profit.poolFees)}</div><div className="stat-label">Pool fee / day</div></div>
            <div><div className="stat-value">${fmt(result.breakEven)}</div><div className="stat-label">Break-even $/kWh</div></div>
          </div>
          <div className="notice" style={{ marginTop: "1rem" }}>
            <strong>Estimate.</strong> Difficulty and price change every day, so real results will differ. Not investment advice.
            Phones can&apos;t mine profitably.
          </div>
        </div>

        <div className="card">
          <strong>Breakdown ($/day)</strong>
          <div style={{ marginTop: ".6rem" }}>
            <BarChart label="Profit breakdown" data={[
              { name: "revenue", value: Math.max(0, result.profit.income) },
              { name: "pool fee", value: result.profit.poolFees, color: "var(--warn)" },
              { name: "electricity", value: result.profit.electricity, color: "var(--danger)" },
              { name: "profit", value: Math.max(0, result.profit.profit), color: "var(--ok)" },
            ]} />
          </div>
        </div>

        <div className="card">
          <strong>Formula</strong>
          <pre className="code" style={{ marginTop: ".6rem" }}>{`share      = hashrate / network_hashrate
blocks/day = 86400 / block_time
coins/day  = share * blocks/day * block_reward
revenue    = coins/day * price
profit     = revenue - pool_fee% - (kW * 24 * electricity)`}</pre>
        </div>
      </div>
    </div>
  );
}
