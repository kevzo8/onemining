import type { Metadata } from "next";
import { Check, ExternalLink, Minus, Settings2, Wallet } from "lucide-react";
import { pageMetadata } from "../../lib/site";
import { POOLS, type PoolPreset } from "../../lib/pools";
import { PayoutWait } from "../../components/PayoutWait";
import { PoolSetup } from "../../components/PoolSetup";

export const metadata: Metadata = pageMetadata({
  title: "SupportXMR vs MoneroOcean: choosing a Monero pool and payout",
  description:
    "Live side-by-side of SupportXMR and MoneroOcean: pool fees, minimum payouts, payout fees, pool size, pros and cons, and how long your computer waits for its first payout.",
  path: "/pools",
});

// Live pool rules and size, refreshed every 10 minutes.
export const revalidate = 600;

const ATOMIC = 1e12;

type Config = { pplns_fee?: number; min_wallet_payout?: number; manual_wallet?: number; maturity_depth?: number; payout_policy?: { minimumThreshold?: number; defaultThreshold?: number; feeFormula?: { maxFee?: number; zeroFeeThreshold?: number } } };
type Stats = { pool_statistics?: { hashRate?: number; miners?: number; totalMinersPaid?: number } };

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { next: { revalidate: 600 }, signal: AbortSignal.timeout(8000), headers: { "User-Agent": "OneMining/0.1" } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

type Live = {
  preset: PoolPreset;
  feePercent: number | null;
  minPayout: number;
  defaultPayout: number;
  payoutFeeMax: number | null;
  zeroFeeFrom: number | null;
  maturityBlocks: number | null;
  hashrate: number | null;
  miners: number | null;
  minersPaid: number | null;
};

async function loadPool(preset: PoolPreset): Promise<Live> {
  const [config, stats] = await Promise.all([getJson<Config>(`${preset.api}/config`), getJson<Stats>(`${preset.api}/pool/stats`)]);
  const policy = config?.payout_policy;
  return {
    preset,
    feePercent: config?.pplns_fee ?? null,
    minPayout: policy?.minimumThreshold ?? (config?.manual_wallet ? config.manual_wallet / ATOMIC : preset.minPayoutXmr),
    defaultPayout: policy?.defaultThreshold ?? (config?.min_wallet_payout ? config.min_wallet_payout / ATOMIC : preset.defaultPayoutXmr),
    payoutFeeMax: policy?.feeFormula?.maxFee ?? null,
    zeroFeeFrom: policy?.feeFormula?.zeroFeeThreshold ?? null,
    maturityBlocks: config?.maturity_depth ?? null,
    hashrate: stats?.pool_statistics?.hashRate ?? null,
    miners: stats?.pool_statistics?.miners ?? null,
    minersPaid: stats?.pool_statistics?.totalMinersPaid ?? null,
  };
}

function hashrateText(hs: number | null) {
  if (!hs) return "—";
  if (hs >= 1e9) return `${(hs / 1e9).toFixed(2)} GH/s`;
  return `${(hs / 1e6).toFixed(0)} MH/s`;
}

export default async function PoolsPage() {
  const [network, ...pools] = await Promise.all([
    getJson<{ difficulty: number; value: number }>("https://www.supportxmr.com/api/network/stats"),
    ...POOLS.map(loadPool),
  ]);
  const networkHs = network ? network.difficulty / 120 : null;
  const share = (hs: number | null) => (hs && networkHs ? `${((hs / networkHs) * 100).toFixed(0)}% of all Monero mining` : "");

  const rows: { label: string; hint?: string; value: (p: Live) => string }[] = [
    { label: "Pool fee", hint: "Taken from everything you earn", value: (p) => (p.feePercent === null ? "—" : `${p.feePercent}%`) },
    { label: "Lowest payout you can set", value: (p) => `${p.minPayout} XMR` },
    { label: "Payout if you never change it", value: (p) => `${p.defaultPayout} XMR` },
    {
      label: "Network fee on each payout",
      value: (p) => (p.payoutFeeMax ? `Up to ${p.payoutFeeMax} XMR; free from ${p.zeroFeeFrom} XMR` : "Not published"),
    },
    { label: "Blocks before rewards count", hint: "Monero makes a block about every 2 minutes", value: (p) => (p.maturityBlocks ? `${p.maturityBlocks} (≈ ${Math.round((p.maturityBlocks * 2) / 6) / 10} h)` : "—") },
    { label: "Pool size", value: (p) => [hashrateText(p.hashrate), share(p.hashrate)].filter(Boolean).join(" · ") },
    { label: "Miners right now", value: (p) => (p.miners ? p.miners.toLocaleString("en-US") : "—") },
    { label: "Server OneMining uses", value: (p) => p.preset.url },
  ];

  return (
    <main className="container" style={{ paddingBottom: "2rem" }}>
      <section className="page-hero">
        <span className="eyebrow">Pools &amp; payouts</span>
        <h1 className="display">
          Pick a pool, <span className="grad-text">get paid sooner</span>
        </h1>
        <p className="lead">
          A pool decides two things for you: what it keeps as a fee, and how much you must earn before it sends coins to your wallet. Here are the
          two pools OneMining sets up in one click, side by side, with live numbers from each pool.
        </p>
      </section>

      <section className="section" style={{ paddingTop: "1rem" }}>
        <div className="section-head">
          <span className="eyebrow">Short answer</span>
          <h2 className="h2">Which one should I use?</h2>
        </div>
        <div className="grid grid-2">
          <div className="card pool-verdict">
            <h3>Choose MoneroOcean if…</h3>
            <p className="muted">you mine on one ordinary computer and want to see real coins in your wallet within weeks. Set its payout to 0.01 XMR or more so the network fee stays small.</p>
          </div>
          <div className="card pool-verdict">
            <h3>Choose SupportXMR if…</h3>
            <p className="muted">you have several fast computers (enough to earn 0.1 XMR in a few weeks), or you only want plain Monero mining and don&apos;t mind waiting.</p>
          </div>
        </div>
        <p className="faint" style={{ fontSize: ".82rem", marginTop: ".75rem" }}>
          Either way you earn about the same: the pool changes how often you&apos;re paid, not how much your computer makes. Only a faster computer (or more of them) earns more.
        </p>
      </section>

      <section className="section">
        <div className="section-head">
          <span className="eyebrow">Your computer</span>
          <h2 className="h2">How long until your first payout?</h2>
          <p className="lead">Type your hashrate (it&apos;s on your dashboard) to see the wait at each pool&apos;s lowest payout.</p>
        </div>
        <PayoutWait
          network={network ? { difficulty: network.difficulty, rewardXmr: network.value / ATOMIC } : null}
          pools={pools.map((p) => ({ name: p.preset.name, feePercent: p.feePercent ?? 0, minPayout: p.minPayout, payoutFee: p.payoutFeeMax }))}
        />
      </section>

      <section className="section">
        <div className="section-head">
          <span className="eyebrow">Side by side</span>
          <h2 className="h2">The numbers</h2>
          <p className="lead">Read live from each pool&apos;s own API{networkHs ? `; Monero's whole network is about ${hashrateText(networkHs)} right now` : ""}.</p>
        </div>
        <div className="card" style={{ overflowX: "auto" }}>
          <table className="table pool-table">
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Detail</span>
                </th>
                {pools.map((p) => (
                  <th key={p.preset.id} scope="col">
                    {p.preset.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">
                    {row.label}
                    {row.hint ? <small>{row.hint}</small> : null}
                  </th>
                  {pools.map((p) => (
                    <td key={p.preset.id}>{row.value(p)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <span className="eyebrow">Pros and cons</span>
          <h2 className="h2">The trade-offs in plain words</h2>
        </div>
        <div className="grid grid-2">
          {POOLS.map((p) => (
            <div key={p.id} className="card">
              <h3 className="sees-title" style={{ justifyContent: "space-between" }}>
                {p.name}
                <a className="pool-site" href={p.site} target="_blank" rel="noreferrer noopener">
                  Website <ExternalLink size={13} />
                </a>
              </h3>
              <ul className="sees-list">
                {p.pros.map((s) => (
                  <li key={s}>
                    <Check size={16} className="ok" /> {s}
                  </li>
                ))}
                {p.cons.map((s) => (
                  <li key={s}>
                    <Minus size={16} className="no" /> {s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="setup">
        <div className="section-head">
          <span className="eyebrow">After you pick</span>
          <h2 className="h2">Extra setup each pool needs</h2>
          <p className="lead">
            SupportXMR works as soon as you pick it. MoneroOcean needs a few minutes more, or it pays no sooner than SupportXMR. Your dashboard ticks
            these off from the pool&apos;s live data.
          </p>
        </div>
        <div className="grid grid-2" style={{ alignItems: "start" }}>
          {POOLS.map((p) => (
            <PoolSetup key={p.id} preset={p} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <span className="eyebrow">How to</span>
          <h2 className="h2">Switch pools and lower your payout</h2>
        </div>
        <div className="grid grid-2">
          <div className="card">
            <h3 className="sees-title">
              <Settings2 size={18} /> 1. Switch in your dashboard
            </h3>
            <ol className="pool-steps">
              <li>
                Open your <a href="/dashboard">dashboard</a> and find <b>Payout and mining settings</b>.
              </li>
              <li>Tap the pool you want, then <b>Save</b>.</li>
              <li>Every linked computer switches within about 10 seconds. No reinstall needed.</li>
            </ol>
          </div>
          <div className="card">
            <h3 className="sees-title">
              <Wallet size={18} /> 2. Set your payout amount on the pool&apos;s site
            </h3>
            <ul className="pool-steps">
              {POOLS.map((p) => (
                <li key={p.id}>
                  <b>{p.name}:</b> {p.thresholdHow.replace(/^On [^,]+, /, "")}{" "}
                  <a href={p.site} target="_blank" rel="noreferrer noopener">
                    Open {p.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="notice" style={{ marginTop: "1rem" }}>
          Each pool keeps its own balance for your address. Coins already pending at one pool stay there and are only paid once that balance reaches
          that pool&apos;s payout amount, so pick one pool and stay with it. Your coins are never held by OneMining.
        </div>
      </section>
    </main>
  );
}
