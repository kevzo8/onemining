"use client";

import { useState } from "react";

// Time to each pool's lowest payout at a given hashrate, from live difficulty and block reward.
// Expected XMR/day = hashrate × 86400 × reward ÷ difficulty, minus the pool fee.

type PoolInput = { name: string; feePercent: number; minPayout: number; payoutFee: number | null };

function waitText(days: number) {
  if (!Number.isFinite(days)) return "—";
  if (days < 1.5) return "about a day";
  if (days < 60) return `about ${Math.round(days)} days`;
  if (days < 730) return `about ${Math.round(days / 30.4)} months`;
  return `about ${(days / 365).toFixed(1)} years`;
}

const QUICK = [1000, 3000, 10000];

export function PayoutWait({ network, pools }: { network: { difficulty: number; rewardXmr: number } | null; pools: PoolInput[] }) {
  const [hs, setHs] = useState(3000);
  if (!network) return <div className="notice">Live Monero network data is unavailable right now, so this estimate can&apos;t be shown. Try again in a minute.</div>;
  const grossPerDay = (hs * 86400 * network.rewardXmr) / network.difficulty;

  return (
    <div className="card payout-wait">
      <div className="payout-wait-input">
        <label htmlFor="pw-hs">Your hashrate</label>
        <div className="affix">
          <input id="pw-hs" className="input" type="number" min={0} step={100} value={hs} onChange={(e) => setHs(Math.max(0, Number(e.target.value) || 0))} />
          <span>H/s</span>
        </div>
        <div className="payout-wait-quick">
          {QUICK.map((q) => (
            <button key={q} type="button" className={`chip-btn ${hs === q ? "on" : ""}`} onClick={() => setHs(q)}>
              {q / 1000} kH/s
            </button>
          ))}
        </div>
        <p className="faint" style={{ fontSize: ".78rem", margin: ".5rem 0 0" }}>
          ≈ {grossPerDay.toFixed(6)} XMR a day before fees.
        </p>
      </div>
      <div className="payout-wait-results">
        {pools.map((p) => {
          const perDay = grossPerDay * (1 - p.feePercent / 100);
          const days = perDay > 0 ? p.minPayout / perDay : Infinity;
          const received = p.payoutFee ? p.minPayout - p.payoutFee : null;
          return (
            <div key={p.name} className="payout-wait-pool">
              <span className="faint">{p.name}</span>
              <strong>{hs ? waitText(days) : "—"}</strong>
              <small className="muted">
                to reach its lowest payout of {p.minPayout} XMR
                {received !== null ? `; you receive ${received.toFixed(4)} XMR after the network fee` : ""}
              </small>
            </div>
          );
        })}
      </div>
      <p className="faint" style={{ gridColumn: "1 / -1", fontSize: ".78rem", margin: 0 }}>
        An average from today&apos;s difficulty and reward. Real payouts arrive a little earlier or later, because pools find blocks by luck. Assumes the computer mines all day.
      </p>
    </div>
  );
}
