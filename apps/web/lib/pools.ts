// The pools OneMining can set up in one click. Both run nodejs-pool, so their public APIs
// (miner stats, payments, per-address payout threshold, config) have the same shape.
// Payout rules were checked in December 2026 against each pool's own /config API and help pages;
// the dashboard and /pools page re-read the live config, so these are only fallback text.
// Plain module (no "use client"), shared by server pages, the API route and the dashboard.

export type PoolId = "supportxmr" | "moneroocean";

export type PoolPreset = {
  id: PoolId;
  name: string;
  url: string; // host:port XMRig connects to (443 = TLS)
  host: string; // matched against the saved pool to recognise it
  api: string; // nodejs-pool API base
  site: string; // the pool's own website
  thresholdHow: string; // where to change the payout amount, as the pool's site lays it out
  feeText: string;
  minPayoutXmr: number;
  defaultPayoutXmr: number;
  bestFor: string;
  pros: string[];
  cons: string[];
};

export const POOLS: PoolPreset[] = [
  {
    id: "supportxmr",
    name: "SupportXMR",
    url: "pool.supportxmr.com:443",
    host: "supportxmr.com",
    api: "https://www.supportxmr.com/api",
    site: "https://www.supportxmr.com",
    thresholdHow: "On supportxmr.com, enter your address, then click the settings icon between “XMR Pending” and “XMR Paid” and set the payment threshold.",
    feeText: "0.6% pool fee",
    minPayoutXmr: 0.1,
    defaultPayoutXmr: 0.3,
    bestFor: "Big, long-running pool. Pays in larger, less frequent amounts.",
    pros: [
      "One of the largest Monero pools, so it finds blocks often and your balance grows smoothly.",
      "Mines Monero only: what you see is exactly what you mine.",
      "Simple website: enter your address to see your balance and payments.",
      "Also merge-mines Tari: you can add a Tari address on its site for a small extra coin.",
    ],
    cons: [
      "Lowest payout is 0.1 XMR, which takes a typical laptop more than a year.",
      "0.6% pool fee on everything you earn.",
      "Its size is a downside for Monero itself: around a quarter of all mining power in one pool.",
      "Doesn't say on its site whether a network fee comes out of payouts.",
    ],
  },
  {
    id: "moneroocean",
    name: "MoneroOcean",
    url: "gulf.moneroocean.stream:443",
    host: "moneroocean.stream",
    api: "https://api.moneroocean.stream",
    site: "https://moneroocean.stream",
    thresholdHow: "On moneroocean.stream, enter your address, open its wallet settings and set the payout threshold (lowest 0.003 XMR).",
    feeText: "0% pool fee; payouts below 4 XMR pay a network fee (up to 0.0004 XMR)",
    minPayoutXmr: 0.003,
    defaultPayoutXmr: 0.3,
    bestFor: "Much lower minimum payout, so small computers get paid sooner.",
    pros: [
      "Lowest payout is 0.003 XMR: a typical laptop gets its first payout in weeks, not a year.",
      "0% pool fee.",
      "Smaller pool, which is healthier for Monero's decentralisation.",
      "Pays in XMR whatever it mines.",
    ],
    cons: [
      "Small payouts pay the network fee: 0.0004 XMR at the 0.003 minimum (13%). The fee shrinks as the payout grows and is zero from 4 XMR.",
      "Default payout is 0.3 XMR: you must lower it yourself on its website.",
      "Can switch miners to other coins' algorithms. OneMining's agent pins Monero (rx/0) so your numbers stay comparable.",
      "Smaller pool, so its balance updates in bigger, less regular steps.",
    ],
  },
];

/** The preset a saved "host:port" belongs to, or null for a custom pool. */
export function poolFor(saved: string): PoolPreset | null {
  const s = saved.toLowerCase();
  return POOLS.find((p) => s.includes(p.host)) ?? null;
}
