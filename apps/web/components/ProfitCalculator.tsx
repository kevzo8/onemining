"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArrowRight, Coins, DollarSign, Ticket, Users, Zap } from "lucide-react";
import { breakEvenElectricity, dailyProfit, DEFAULT_SETTINGS, revenueOnCoin, type CoinNetwork } from "@onemining/core";

const fmt = (n: number, d = 4) => (Number.isFinite(n) ? n.toFixed(d) : "?");
// Money with the sign before the dollar: -0.06 becomes "−$0.0600".
const usd = (n: number) => (Number.isFinite(n) && n < 0 ? "−$" + fmt(-n) : "$" + fmt(n));
const usdCents = (n: number) => (Number.isFinite(n) && n < 0 ? "−$" + (-n).toFixed(2) : "$" + fmt(n, 2));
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

  const share = networkHashrate > 0 ? hs / networkHashrate : 0;
  const blocksPerDay = blockTime > 0 ? 86_400 / blockTime : 0;
  const coinsPerDay = share * blocksPerDay * blockReward;
  const kwhPerDay = (powerW / 1000) * 24;
  const steps: Step[] = [
    {
      icon: <Ticket size={16} />,
      title: "Your share of all guesses",
      words: "your hashrate ÷ network hashrate",
      math: `${compact(hs)} ÷ ${compact(networkHashrate)}`,
      result: share > 0 ? `1 in ${Math.round(1 / share).toLocaleString("en-US")}` : "0",
    },
    {
      icon: <Coins size={16} />,
      title: "Coins per day",
      words: "share × draws per day × prize",
      math: `share × ${Math.round(blocksPerDay)} × ${blockReward} XMR`,
      result: `${coinsPerDay.toFixed(6)} XMR`,
    },
    {
      icon: <DollarSign size={16} />,
      title: "Revenue",
      words: "coins × XMR price",
      math: `${coinsPerDay.toFixed(6)} × $${priceUsd.toFixed(2)}`,
      result: usd(result.profit.income),
    },
    {
      icon: <Users size={16} />,
      title: "Pool fee",
      words: "revenue × fee %",
      math: `${usd(result.profit.income)} × ${poolFee}%`,
      result: "−" + usd(result.profit.poolFees),
      tone: "warn",
    },
    {
      icon: <Zap size={16} />,
      title: "Electricity",
      words: "watts × 24 h ÷ 1000 × $/kWh",
      math: `${powerW} W × 24 h = ${kwhPerDay.toFixed(2)} kWh × $${electricity.toFixed(3)}`,
      result: "−" + usd(result.profit.electricity),
      tone: "danger",
    },
  ];

  return (
    <div className="grid grid-2" style={{ alignItems: "start" }}>
      <div className="stack">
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

        <div className="calc-fields">
          <div className="field">
            <label>Hashrate <a className="help-link" href="#what-is-hashrate">What&apos;s this?</a></label>
            <div className="calc-pair">
              <input className="input" type="number" min={0} value={hashrate} onChange={(e) => setHashrate(Number(e.target.value) || 0)} aria-label="Hashrate" />
              <select className="select" value={unit} onChange={(e) => setUnit(Number(e.target.value))} aria-label="Hashrate unit">
                <option value={1}>H/s</option>
                <option value={1000}>kH/s</option>
                <option value={1_000_000}>MH/s</option>
                <option value={1_000_000_000}>GH/s</option>
                <option value={1_000_000_000_000}>TH/s</option>
              </select>
            </div>
            {unit !== 1 ? <span className="faint" style={{ fontSize: ".78rem" }}>= {hs.toLocaleString()} H/s</span> : null}
          </div>

          <div className="field">
            <label>Extra power <a className="help-link" href="#what-is-power">What&apos;s this?</a></label>
            <div className="affix">
              <input className="input" type="number" min={0} value={powerW} onChange={(e) => setPowerW(Number(e.target.value) || 0)} aria-label="Extra power while mining, watts" />
              <span>W</span>
            </div>
          </div>
        </div>

        <div className="field">
          <label>Electricity price <a className="help-link" href="#what-is-kwh">What&apos;s this?</a></label>
          <div className="slider-row">
            <input className="range" type="range" min={0} max={1} step={0.005} value={electricity} onChange={(e) => setElectricity(Number(e.target.value))} aria-label="Electricity price slider" />
            <div className="affix affix-left">
              <span>$</span>
              <input className="input" type="number" min={0} step={0.01} value={electricity} onChange={(e) => setElectricity(Number(e.target.value) || 0)} aria-label="Electricity price, dollars per kWh" />
            </div>
            <span className="faint unit-note">/kWh</span>
          </div>
        </div>

        <div className="field">
          <label>Pool fee <a className="help-link" href="#what-is-a-pool">What&apos;s this?</a></label>
          <div className="slider-row">
            <input className="range" type="range" min={0} max={5} step={0.1} value={poolFee} onChange={(e) => setPoolFee(Number(e.target.value))} aria-label="Pool fee slider" />
            <div className="affix">
              <input className="input" type="number" min={0} max={100} step={0.1} value={poolFee} onChange={(e) => setPoolFee(Number(e.target.value) || 0)} aria-label="Pool fee, percent" />
              <span>%</span>
            </div>
            <span className="unit-note" />
          </div>
        </div>

        <hr className="hr" />
        <h3 style={{ marginBottom: ".25rem" }}>
          Monero network{" "}
          {live ? <span className="badge badge-ok">Live</span> : <span className="badge badge-warn">Enter values</span>}
        </h3>
        <p className="faint" style={{ fontSize: ".8rem", marginTop: 0 }}>
          {live ? "Filled in from today's network (SupportXMR) and price (CoinGecko). Change them to test scenarios." : "Live data is unavailable right now; enter today's values."}
        </p>

        <div className="calc-fields calc-fields-3">
          <div className="field">
            <label>Network hashrate <a className="help-link" href="#what-is-network-hashrate">?</a></label>
            <div className="affix">
              <input className="input" type="number" min={1} value={networkHashrate} onChange={(e) => setNetworkHashrate(Number(e.target.value) || 1)} aria-label="Network hashrate, H/s" />
              <span>H/s</span>
            </div>
            <span className="faint" style={{ fontSize: ".78rem" }}>≈ {(networkHashrate / 1e9).toFixed(2)} GH/s</span>
          </div>
          <div className="field">
            <label>Block reward <a className="help-link" href="#what-is-block-reward">?</a></label>
            <div className="affix">
              <input className="input" type="number" min={0} step={0.1} value={blockReward} onChange={(e) => setBlockReward(Number(e.target.value) || 0)} aria-label="Block reward, XMR" />
              <span>XMR</span>
            </div>
            <span className="faint" style={{ fontSize: ".78rem" }}>every {blockTime}s</span>
          </div>
          <div className="field">
            <label>XMR price</label>
            <div className="affix affix-left">
              <span>$</span>
              <input className="input" type="number" min={0} step={0.01} value={priceUsd} onChange={(e) => setPriceUsd(Number(e.target.value) || 0)} aria-label="XMR price, USD" />
            </div>
          </div>
        </div>
      </div>

      <FormulaCard steps={steps} profitable={profitable} total={usd(result.profit.profit)} />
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

        <Breakdown income={result.profit.income} fees={result.profit.poolFees} electricity={result.profit.electricity} profit={result.profit.profit} />
        <WhatIf
          netIncome={result.profit.income - result.profit.poolFees}
          kwhPerDay={kwhPerDay}
          current={electricity}
          breakEven={result.breakEven}
          onPick={setElectricity}
        />
        <div className="card cta-mini">
          <div>
            <strong>Ready to try it?</strong>
            <p className="muted" style={{ margin: ".25rem 0 0", fontSize: ".88rem" }}>
              The step-by-step guide gets your computer mining in about 10 minutes. Stop anytime.
            </p>
            <a href="/pools" style={{ fontSize: ".82rem", fontWeight: 600 }}>
              When would I get paid? Compare pools →
            </a>
          </div>
          <a className="btn btn-primary btn-sm" href="/start-mining">
            Start mining <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}

type Step = { icon: ReactNode; title: string; words: string; math: string; result: string; tone?: "warn" | "danger" };

// 5,870,489,080 -> "5.87 G" ; 2,400 -> "2,400"
function compact(n: number) {
  if (n >= 1e12) return `${(n / 1e12).toFixed(2)} T`;
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)} G`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)} M`;
  return Math.round(n).toLocaleString("en-US");
}

function FormulaCard({ steps, profitable, total }: { steps: Step[]; profitable: boolean; total: string }) {
  return (
    <div className="card formula-card">
      <div className="row spread" style={{ marginBottom: ".2rem" }}>
        <strong>How we got this</strong>
        <span className="faint" style={{ fontSize: ".78rem" }}>updates as you type</span>
      </div>
      <ol className="formula-steps">
        {steps.map((step) => (
          <li key={step.title} className={step.tone ? `tone-${step.tone}` : undefined}>
            <span className="formula-icon" aria-hidden="true">{step.icon}</span>
            <div className="formula-body">
              <b>{step.title}</b>
              <small>{step.words}</small>
              <code>{step.math}</code>
            </div>
            <span className="formula-result mono">{step.result}</span>
          </li>
        ))}
      </ol>
      <div className={`formula-total ${profitable ? "is-profit" : "is-loss"}`}>
        <span>
          <b>Profit per day</b>
          <small>revenue − pool fee − electricity</small>
        </span>
        <span className="mono">{total}</span>
      </div>
      <p className="faint" style={{ margin: ".7rem 0 0", fontSize: ".8rem" }}>
        <b>Break-even $/kWh</b> is the electricity price where profit would be exactly $0. Pay less than that and you profit.
      </p>
    </div>
  );
}

// Where each day's money goes, as bars sized to the real amounts (cents, not a $1 scale).
function Breakdown({ income, fees, electricity, profit }: { income: number; fees: number; electricity: number; profit: number }) {
  const rows = [
    { name: "Coins earned", value: income, tone: "ok", sign: "" },
    { name: "Pool fee", value: fees, tone: "warn", sign: "−" },
    { name: "Electricity", value: electricity, tone: "danger", sign: "−" },
  ];
  const max = Math.max(income, fees, electricity, Math.abs(profit), 1e-9);
  const takeaway =
    income <= 0
      ? "Enter a hashrate to see where the money goes."
      : electricity > income
        ? `Electricity costs ${(electricity / income).toFixed(1)}× what the coins are worth.`
        : `You keep ${Math.max(0, (profit / income) * 100).toFixed(0)}% of what you mine after costs.`;
  return (
    <div className="card">
      <strong>Where the money goes (per day)</strong>
      <div className="money-bars">
        {rows.map((row) => (
          <div key={row.name} className={`money-row tone-${row.tone}`}>
            <span>{row.name}</span>
            <div className="money-track">
              <i style={{ width: `${(row.value / max) * 100}%` }} />
            </div>
            <b className="mono">
              {row.sign}${row.value.toFixed(4)}
            </b>
          </div>
        ))}
        <div className={`money-row money-result ${profit < 0 ? "tone-danger" : "tone-ok"}`}>
          <span>{profit < 0 ? "You lose" : "You keep"}</span>
          <div className="money-track">
            <i style={{ width: `${(Math.abs(profit) / max) * 100}%` }} />
          </div>
          <b className="mono">{usd(profit)}</b>
        </div>
      </div>
      <p className="faint" style={{ margin: ".8rem 0 0", fontSize: ".85rem" }}>{takeaway}</p>
    </div>
  );
}


// Profit at common electricity prices, for the computer entered above. Click a row to use it.
const PRICE_POINTS = [
  { price: 0, label: "Free (solar, included in rent)" },
  { price: 0.05, label: "Very cheap" },
  { price: 0.1, label: "Cheap" },
  { price: 0.15, label: "Moderate" },
  { price: 0.2, label: "Typical home price" },
  { price: 0.3, label: "Expensive" },
];

function WhatIf({
  netIncome,
  kwhPerDay,
  current,
  breakEven,
  onPick,
}: {
  netIncome: number;
  kwhPerDay: number;
  current: number;
  breakEven: number;
  onPick: (price: number) => void;
}) {
  // Your own price gets its own highlighted row when it isn't one of the presets.
  const listed = PRICE_POINTS.some((p) => Math.abs(p.price - current) < 1e-9);
  const rows = listed ? PRICE_POINTS : [...PRICE_POINTS, { price: current, label: "Your price" }].sort((a, b) => a.price - b.price);
  return (
    <div className="card">
      <div className="row spread">
        <strong>What if your electricity cost…</strong>
        <span className="faint" style={{ fontSize: ".78rem" }}>tap a row to try it</span>
      </div>
      <div className="whatif">
        <div className="whatif-head">
          <span>Price per kWh</span>
          <span>Per day</span>
          <span>Per month</span>
        </div>
        {rows.map((p) => {
          const day = netIncome - kwhPerDay * p.price;
          const isCurrent = Math.abs(p.price - current) < 1e-9;
          return (
            <button
              key={p.price}
              type="button"
              className={`whatif-row ${isCurrent ? "is-current" : ""} ${day < 0 ? "is-loss" : "is-profit"}`}
              onClick={() => onPick(p.price)}
            >
              <span>
                <b className="mono">${p.price.toFixed(Math.abs(Math.round(p.price * 100) - p.price * 100) > 1e-6 ? 3 : 2)}</b>
                <small>{isCurrent ? "Your price" : p.label}</small>
              </span>
              <span className="mono">{usd(day)}</span>
              <span className="mono">{usdCents(day * 30)}</span>
            </button>
          );
        })}
      </div>
      <p className="faint" style={{ margin: ".75rem 0 0", fontSize: ".82rem" }}>
        {breakEven > 0 ? (
          <>
            This computer only makes money below <b>${breakEven.toFixed(3)}/kWh</b>.
          </>
        ) : (
          <>Enter a hashrate to see the break-even price.</>
        )}{" "}
        Price labels are rough guides; check your own bill.
      </p>
    </div>
  );
}
