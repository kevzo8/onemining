"use client";

import { Component, Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery } from "convex/react";
import { ConvexError } from "convex/values";
import { Activity, CheckCircle2, Coins, Copy, Cpu, Download, Eye, EyeOff, Gauge, Home, Moon, KeyRound, LayoutDashboard, Settings as SettingsIcon, LogOut, Play, Plus, Power, RotateCcw, Save, Server, Trash2, Wallet } from "lucide-react";
import { PairArt } from "./Art";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { LineChart } from "./Charts";
import { POOLS, poolFor } from "../lib/pools";
import { PoolSetup } from "./PoolSetup";

const KEY_STORAGE = "onemining.accountKey";
const HIDE_ADDRESS_STORAGE = "onemining.hideAddress";
const ONLINE_MS = 30_000;
const DEFAULT_POWER_W = 65;
const DEFAULT_PRICE_KWH = 0.07;

// ------------------------------------------------------------------ helpers

function newKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function errorText(err: unknown) {
  if (err instanceof ConvexError) return typeof err.data === "string" ? err.data : JSON.stringify(err.data);
  const message = err instanceof Error ? err.message : String(err);
  return message.replace(/^\[.*?\]\s*/, "").replace(/^Uncaught (Convex)?Error:\s*/, "").split("\n")[0];
}

export function formatHashrate(hs?: number | null) {
  if (!hs) return "0 H/s";
  if (hs >= 1e6) return `${(hs / 1e6).toFixed(2)} MH/s`;
  if (hs >= 1e3) return `${(hs / 1e3).toFixed(2)} kH/s`;
  return `${Math.round(hs)} H/s`;
}

/** "about 11 days" / "about 4 months" / "about 1.2 years" for a coin amount at a daily rate. */
function waitText(amountXmr: number, perDay: number) {
  if (amountXmr <= 0) return "any time now";
  if (!perDay) return "—";
  const days = amountXmr / perDay;
  if (days < 1.5) return "about a day";
  if (days < 60) return `about ${Math.round(days)} days`;
  if (days < 730) return `about ${Math.round(days / 30.4)} months`;
  return `about ${(days / 365).toFixed(days < 3650 ? 1 : 0)} years`;
}

function formatDuration(sec?: number | null) {
  if (!sec) return "—";
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m ${Math.floor(sec % 60)}s`;
}

function ago(at: number, now: number) {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return new Date(at).toLocaleDateString();
}

const xmr = (value: number, digits = 6) => `${value.toFixed(digits)} XMR`;
const usd = (value: number) => `${value < 0 ? "−" : ""}$${Math.abs(value).toFixed(value !== 0 && Math.abs(value) < 1 ? 3 : 2)}`;

function useNow(intervalMs = 5000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

class QueryErrorBoundary extends Component<{ onReset: () => void; children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(error: unknown) {
    return { error: errorText(error) };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="card" style={{ maxWidth: 560 }}>
        <div className="notice notice-danger" style={{ marginBottom: "1rem" }}>{this.state.error}</div>
        <button className="btn btn-ghost" type="button" onClick={this.props.onReset}>
          <LogOut size={16} className="ic" /> Use a different account key
        </button>
      </div>
    );
  }
}

// ------------------------------------------------------------------ entry

export function Dashboard() {
  const [key, setKey] = useState<string | null | undefined>(undefined);
  useEffect(() => setKey(localStorage.getItem(KEY_STORAGE)), []);

  const remember = (value: string | null) => {
    if (value) localStorage.setItem(KEY_STORAGE, value);
    else localStorage.removeItem(KEY_STORAGE);
    setKey(value);
  };

  if (key === undefined) return <p className="muted">Loading…</p>;
  if (!key) return <Welcome onReady={remember} />;
  return (
    <QueryErrorBoundary key={key} onReset={() => remember(null)}>
      <Signed accountKey={key} onSignOut={() => remember(null)} />
    </QueryErrorBoundary>
  );
}

function Welcome({ onReady }: { onReady: (key: string) => void }) {
  const createAccount = useMutation(api.mining.createAccount);
  const [existing, setExisting] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function create() {
    setBusy(true);
    setError("");
    try {
      const key = newKey();
      await createAccount({ key });
      onReady(key);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid grid-2">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>New here?</h2>
        <p className="muted">
          Create a private dashboard. There&apos;s no email or password: you get an account key that only you keep. We store only a
          fingerprint of it.
        </p>
        <button className="btn btn-primary" type="button" onClick={create} disabled={busy}>
          <Plus size={16} className="ic" /> Create my dashboard
        </button>
      </div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Already have a key?</h2>
        <p className="muted">Paste the account key you saved to open your dashboard on this device.</p>
        <div className="field">
          <input className="input mono" value={existing} onChange={(e) => setExisting(e.target.value.trim())} placeholder="Account key" />
        </div>
        <button className="btn btn-ghost" type="button" disabled={existing.length < 32} onClick={() => onReady(existing)}>
          <KeyRound size={16} className="ic" /> Open dashboard
        </button>
      </div>
      {error ? <div className="notice notice-danger">{error}</div> : null}
    </div>
  );
}

// ------------------------------------------------------------------ signed in

type PoolData = {
  network: { difficulty: number; blockRewardXmr: number; height: number; blockTimeSec: number } | null;
  priceUsd: number | null;
  pool:
    | { id: string; name: string; unavailable: true; minPayoutXmr: number | null }
    | {
        id: string;
        name: string;
        unavailable?: undefined;
        payoutThresholdXmr: number | null;
        minPayoutXmr: number | null;
        feePercent: number | null;
        hashrate: number;
        lastShareAt: number | null;
        validShares: number;
        invalidShares: number;
        pendingXmr: number;
        paidXmr: number;
        payments: { at: number; xmr: number; tx: string }[];
        statsUrl: string;
      }
    | null;
};

function usePoolData(address: string | null, pool: string) {
  const [data, setData] = useState<PoolData | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch(`/api/pool?${new URLSearchParams({ address: address ?? "", pool })}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => alive && json && setData(json))
        .catch(() => undefined);
    void load();
    const timer = setInterval(load, 60_000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [address, pool]);
  return data;
}

function Signed({ accountKey, onSignOut }: { accountKey: string; onSignOut: () => void }) {
  const data = useQuery(api.mining.dashboard, { key: accountKey });
  const now = useNow();
  const poolData = usePoolData(data?.payoutAddress ?? null, data?.pool ?? "");

  if (data === undefined) return <p className="muted">Loading your dashboard…</p>;

  const online = data.rigs.filter((rig) => rig.status && rig.status.state === "mining" && now - rig.status.lastSeenAt < ONLINE_MS);
  const totalHs = online.reduce((sum, rig) => sum + (rig.status?.hashrate60s ?? rig.status?.hashrate10s ?? 0), 0);
  const net = poolData?.network;
  // Expected coins/day = your share of network hashrate × blocks per day × reward. Before pool fees.
  const xmrPerDay = net && totalHs ? (totalHs * 86400 * net.blockRewardXmr) / net.difficulty : 0;
  const good = data.rigs.reduce((sum, rig) => sum + (rig.status?.sharesGood ?? 0), 0);
  const total = data.rigs.reduce((sum, rig) => sum + (rig.status?.sharesTotal ?? 0), 0);

  const netProblem = online.length === 0 && data.rigs.some((rig) => rig.status && now - rig.status.lastSeenAt < ONLINE_MS && /reach the pool/i.test(rig.status.message ?? ""));
  const pending = poolData?.pool && !poolData.pool.unavailable ? poolData.pool.pendingXmr : null;
  const incomeUsd = poolData?.priceUsd && xmrPerDay ? xmrPerDay * poolData.priceUsd : null;

  const rigsSection = (
    <section id="rigs" className="dash-section">
      <div className="row spread" style={{ marginBottom: ".75rem", flexWrap: "wrap", gap: ".5rem" }}>
        <h2 style={{ margin: 0 }}>Your rigs</h2>
        {data.payoutAddress ? <AddRig accountKey={accountKey} now={now} rigCount={data.rigs.length} /> : null}
      </div>
      {data.rigs.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "2.5rem 1.5rem" }}>
          <PairArt size={200} />
          <h3 style={{ margin: ".5rem 0 .3rem" }}>No computers linked yet</h3>
          <p className="muted" style={{ margin: 0 }}>
            {data.payoutAddress ? "Click “Add a rig” above to link the computer that will mine." : "Save your Monero payout address first, then add a rig."}{" "}
            <a href="/start-mining">See the guide</a>.
          </p>
        </div>
      ) : (
        <div className="stack" style={{ gap: "1rem" }}>
          {data.rigs.map((rig) => (
            <RigCard key={rig.id} accountKey={accountKey} rig={rig} now={now} />
          ))}
        </div>
      )}
    </section>
  );

  const panels = (
    <div className="grid grid-2 dash-panels" style={{ alignItems: "start" }}>
      <section id="settings" className="dash-section dash-settings">
        <Settings accountKey={accountKey} payoutAddress={data.payoutAddress} pool={data.pool} threadsHint={data.threadsHint} xmrPerDay={xmrPerDay} poolData={poolData} netProblem={netProblem} />
      </section>
      <section id="payouts" className="dash-section dash-payouts">
        <div className="stack" style={{ gap: "1rem" }}>
          <Earnings totalHs={totalHs} xmrPerDay={xmrPerDay} poolData={poolData} now={now} />
          <AccountKeyCard accountKey={accountKey} onSignOut={onSignOut} />
        </div>
      </section>
    </div>
  );

  return (
    <div className="stack dash" style={{ gap: "1.25rem" }}>
      <div id="overview" className="dash-section">
        <div className="grid grid-4 dash-desktop-only">
          <Stat icon={<Server size={17} />} value={`${online.length} / ${data.rigs.length}`} label="Rigs mining" />
          <Stat icon={<Gauge size={17} />} value={formatHashrate(totalHs)} label="Live hashrate" />
          <Stat icon={<Activity size={17} />} value={total ? `${good} / ${total}` : "—"} label="Shares accepted" />
          <Stat icon={<Coins size={17} />} value={pending !== null ? xmr(pending) : "—"} label={pending !== null ? "Pool balance (pending)" : "Pool balance"} />
        </div>
        <PhoneOverview
          accountKey={accountKey}
          now={now}
          rigs={data.rigs}
          onlineCount={online.length}
          totalHs={totalHs}
          cpuPercent={data.threadsHint}
          xmrPerDay={xmrPerDay}
          incomeUsd={incomeUsd}
          shares={total ? `${good} / ${total}` : "—"}
          pending={pending}
        />
      </div>

      <Onboarding hasAddress={Boolean(data.payoutAddress)} hasRig={data.rigs.length > 0} seen={data.rigs.some((rig) => rig.status !== null)} mining={online.length > 0} />

      {/* Once an address is saved, the rigs are what you came for; before that, settings come first. */}
      {/* Keyed so React moves the blocks rather than remounting them (Settings keeps its "Saved" note). */}
      {(data.payoutAddress ? [["rigs", rigsSection], ["panels", panels]] : [["panels", panels], ["rigs", rigsSection]]).map(([key, node]) => (
        <Fragment key={key as string}>{node}</Fragment>
      ))}

      {/* A calm reminder at the bottom of what keeps a rig reachable from the phone. */}
      {data.rigs.length ? (
        <p className="dash-keep-note">
          <Moon size={15} className="ic" aria-hidden="true" />
          <span>
            <b>Mining while you&apos;re away?</b> Keep the computer on, plugged in and awake, with the terminal window running the agent
            minimised (not closed). Your phone can stop and start rigs, but can&apos;t wake a sleeping computer.{" "}
            <a href="/start-mining#keep-mining">Walk-away checklist →</a>
          </span>
        </p>
      ) : null}
      <DashTabs />
    </div>
  );
}

function greeting(now: number) {
  const hour = new Date(now).getHours();
  return hour < 5 ? "Good night" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

/** Phone-only summary, laid out like the preview on the home page: a hashrate ring, today's numbers, and each rig with one-tap control. */
function PhoneOverview({
  accountKey,
  now,
  rigs,
  onlineCount,
  totalHs,
  cpuPercent,
  xmrPerDay,
  incomeUsd,
  shares,
  pending,
}: {
  accountKey: string;
  now: number;
  rigs: RigRow[];
  onlineCount: number;
  totalHs: number;
  cpuPercent: number;
  xmrPerDay: number;
  incomeUsd: number | null;
  shares: string;
  pending: number | null;
}) {
  const r = 62;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, cpuPercent / 100));
  const [value, unit] = formatHashrate(totalHs).split(" ");
  return (
    <div className="card phone-overview dash-mobile-only">
      <div className="row spread">
        <div>
          <div className="faint" style={{ fontSize: ".75rem" }}>{greeting(now)}</div>
          <strong style={{ fontSize: "1.05rem" }}>Your rigs</strong>
        </div>
        <span className={`live-pill ${onlineCount ? "" : "is-idle"}`}>
          <span className="pulse" /> {onlineCount ? `${onlineCount} mining` : "Not mining"}
        </span>
      </div>

      <svg className="ring" viewBox="0 0 150 150" role="img" aria-label={`Live hashrate ${formatHashrate(totalHs)}, CPU limit ${cpuPercent}%`}>
        <defs>
          <linearGradient id="dash-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b9ff66" />
            <stop offset="1" stopColor="#7cf7c0" />
          </linearGradient>
        </defs>
        <circle cx="75" cy="75" r={r} className="ring-track" strokeWidth="10" fill="none" />
        <circle cx="75" cy="75" r={r} stroke="url(#dash-ring)" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray={`${c * pct} ${c}`} transform="rotate(-90 75 75)" opacity={onlineCount ? 1 : 0.35} />
        <text x="75" y="72" textAnchor="middle" fontSize="24" fontWeight="800" className="ring-value">
          {value}
        </text>
        <text x="75" y="91" textAnchor="middle" fontSize="10" className="ring-sub">
          {unit} · {cpuPercent}% CPU
        </text>
      </svg>

      <div className="mini-stats" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <small>Today (est.)</small>
          <b>{xmrPerDay ? `${xmrPerDay.toFixed(5)} XMR` : "—"}</b>
        </div>
        <div>
          <small>≈ USD / day</small>
          <b>{incomeUsd !== null ? `$${incomeUsd.toFixed(3)}` : "—"}</b>
        </div>
        <div>
          <small>Shares</small>
          <b>{shares}</b>
        </div>
        <div>
          <small>Pool balance</small>
          <b>{pending !== null ? `${pending.toFixed(5)} XMR` : "—"}</b>
        </div>
      </div>

      {rigs.length ? (
        <div className="stack" style={{ gap: ".4rem", marginTop: ".7rem" }}>
          {rigs.map((rig) => (
            <QuickRig key={rig.id} accountKey={accountKey} rig={rig} now={now} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** One line per rig in the phone overview: state, speed, and a one-tap Stop / Start. */
function QuickRig({ accountKey, rig, now }: { accountKey: string; rig: RigRow; now: number }) {
  const sendCommand = useMutation(api.mining.sendCommand);
  const [busy, setBusy] = useState(false);
  const status = rig.status;
  const seen = status ? now - status.lastSeenAt < ONLINE_MS : false;
  const state = !status || !seen ? "offline" : status.state;
  const running = state === "mining" || state === "starting";
  const dot = state === "mining" ? "dot-ok" : state === "error" ? "dot-danger" : "dot-warn";
  async function toggle() {
    setBusy(true);
    try {
      await sendCommand({ key: accountKey, rigId: rig.id, type: running ? "stop" : "start" });
    } catch {
      // The full rig card below shows errors; keep this row simple.
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="rig-row quick-rig">
      <a href={`#rig-${rig.id}`} className="row" style={{ gap: ".45rem", minWidth: 0, color: "inherit" }}>
        <span className={`dot ${dot}`} />
        <b className="quick-rig-name">{rig.name}</b>
        <span className="faint mono">{state === "mining" ? formatHashrate(status?.hashrate60s ?? status?.hashrate10s) : state}</span>
      </a>
      {state === "offline" ? null : (
        <button type="button" className={`quick-rig-btn ${running ? "is-stop" : ""}`} onClick={toggle} disabled={busy}>
          {running ? "Stop" : "Start"}
        </button>
      )}
    </div>
  );
}

const TABS = [
  { id: "overview", label: "Home", icon: Home },
  { id: "rigs", label: "Rigs", icon: LayoutDashboard },
  { id: "payouts", label: "Payouts", icon: Wallet },
  { id: "settings", label: "Settings", icon: SettingsIcon },
] as const;

/** Phone-only tab bar at the bottom of the screen; each tab jumps to its section and lights up while you're in it. */
function DashTabs() {
  const [active, setActive] = useState<string>("overview");
  useEffect(() => {
    const els = TABS.map((t) => document.getElementById(t.id)).filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <nav className="dash-tabs dash-mobile-only" aria-label="Dashboard sections">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        return (
          <a key={tab.id} href={`#${tab.id}`} className={active === tab.id ? "on" : undefined} aria-current={active === tab.id ? "location" : undefined} onClick={() => setActive(tab.id)}>
            <Icon size={18} />
            {tab.label}
          </a>
        );
      })}
    </nav>
  );
}

function Onboarding({ hasAddress, hasRig, seen, mining }: { hasAddress: boolean; hasRig: boolean; seen: boolean; mining: boolean }) {
  if (mining) return null;
  const steps = [
    { done: hasAddress, title: "Payout address", body: "Your Monero receive address" },
    { done: hasRig, title: "Link a computer", body: "Add a rig, run the pair command" },
    { done: seen, title: "Start the agent", body: "node onemining-agent.mjs start" },
    { done: mining, title: "Mining", body: "Hashrate and shares appear live" },
  ];
  const current = steps.findIndex((step) => !step.done);
  return (
    <div className="stepper" aria-label="Setup progress">
      {steps.map((step, index) => (
        <div key={step.title} className={step.done ? "done" : index === current ? "current" : ""}>
          <b>
            {step.done ? <CheckCircle2 size={15} color="var(--ok)" /> : <span className="step-badge" style={{ width: 20, height: 20, fontSize: ".7rem", margin: 0 }}>{index + 1}</span>}
            {step.title}
          </b>
          {step.body}
        </div>
      ))}
    </div>
  );
}

function Stat({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div className="card stat-card">
      <span className="stat-icon">{icon}</span>
      <div className="stat-value" style={{ fontSize: "1.5rem" }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function Settings({
  accountKey,
  payoutAddress,
  pool,
  threadsHint,
  xmrPerDay,
  poolData,
  netProblem,
}: {
  accountKey: string;
  payoutAddress: string | null;
  pool: string;
  threadsHint: number;
  xmrPerDay: number;
  poolData: PoolData | null;
  netProblem: boolean;
}) {
  const update = useMutation(api.mining.updateSettings);
  const [address, setAddress] = useState(payoutAddress ?? "");
  // Hidden by default so dashboard screenshots are safe to share. Remembered in this browser.
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    try {
      setHidden(localStorage.getItem(HIDE_ADDRESS_STORAGE) !== "0");
    } catch {}
  }, []);
  const toggleHidden = () => {
    const next = !hidden;
    setHidden(next);
    try {
      localStorage.setItem(HIDE_ADDRESS_STORAGE, next ? "1" : "0");
    } catch {}
  };
  // Nothing to hide until an address is saved; while editing a changed address, keep it visible.
  const masked = hidden && Boolean(payoutAddress) && address === payoutAddress;
  const [poolUrl, setPoolUrl] = useState(pool);
  const [threads, setThreads] = useState(threadsHint);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  // The box is the source of truth: tapping a pool fills it, and typing anything else selects "Other pool".
  const chosen = poolFor(poolUrl);
  const custom = chosen === null;
  const poolInput = useRef<HTMLInputElement>(null);
  const dirty = address !== (payoutAddress ?? "") || poolUrl !== pool || threads !== threadsHint;

  async function save() {
    setStatus(null);
    try {
      await update({ key: accountKey, payoutAddress: address, pool: poolUrl, threadsHint: threads });
      setStatus({ ok: true, text: "Saved. Running rigs pick this up within about 10 seconds." });
    } catch (err) {
      setStatus({ ok: false, text: errorText(err) });
    }
  }

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>
        <Wallet size={17} className="ic" /> Payout and mining settings
      </h3>
      <div className="field">
        <div className="row spread" style={{ gap: ".5rem" }}>
          <label htmlFor="payout-address">Monero (XMR) payout address</label>
          {payoutAddress ? (
            <button type="button" className="btn btn-ghost btn-sm reveal-btn" onClick={toggleHidden} aria-pressed={!hidden} aria-label={hidden ? "Show payout address" : "Hide payout address"}>
              {hidden ? <Eye size={14} className="ic" /> : <EyeOff size={14} className="ic" />} {hidden ? "Show" : "Hide"}
            </button>
          ) : null}
        </div>
        {masked ? (
          <div className="input mono address-masked" aria-label="Payout address (hidden)">
            {"•".repeat(24)} <span className="faint">hidden · tap Show to see or edit</span>
          </div>
        ) : (
          <input id="payout-address" className="input mono" value={address} onChange={(e) => setAddress(e.target.value.trim())} placeholder="4… or 8… (95 characters)" />
        )}
        <p className="faint" style={{ fontSize: ".8rem", margin: ".35rem 0 0" }}>
          Your public receiving address from your own wallet (e.g. Cake Wallet, Feather). Never a seed phrase or private key.
        </p>
      </div>
      <div className="field">
        <label id="pool-label">Pool</label>
        <div className="pool-picks" role="radiogroup" aria-labelledby="pool-label">
          {POOLS.map((p) => {
            const on = chosen?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={on}
                className={`pool-pick ${on ? "on" : ""}`}
                onClick={() => setPoolUrl(p.url)}
              >
                <span className="pool-pick-head">
                  <strong>{p.name}</strong>
                  {on ? <CheckCircle2 size={16} className="ok" /> : null}
                </span>
                <span className="pool-pick-min">
                  Lowest payout <b>{p.minPayoutXmr} XMR</b>
                </span>
                <small>{xmrPerDay ? `First payout ${waitText(p.minPayoutXmr, xmrPerDay)} at your speed` : p.bestFor}</small>
                <small className="faint">{p.feeText}</small>
              </button>
            );
          })}
          <button
            type="button"
            role="radio"
            aria-checked={custom}
            className={`pool-pick pool-pick-custom ${custom ? "on" : ""}`}
            onClick={() => {
              poolInput.current?.focus();
              poolInput.current?.select();
            }}
          >
            <strong>Other pool</strong>
            <small className="faint">Type its host:port below</small>
          </button>
        </div>
        <div className="affix pool-server">
          <input
            ref={poolInput}
            className="input mono"
            value={poolUrl}
            onChange={(e) => setPoolUrl(e.target.value.trim())}
            placeholder="pool.example.com:443"
            aria-label="Pool server (host:port)"
            spellCheck={false}
          />
          <span>{chosen ? chosen.name : "custom"}</span>
        </div>
        <p className="faint" style={{ fontSize: ".8rem", margin: ".45rem 0 0" }}>
          {chosen ? (
            <>
              After saving, your rigs switch within about 10 seconds. Coins already pending at another pool stay there until they reach that pool&apos;s
              minimum. <a href="/pools">Compare the pools</a>
            </>
          ) : (
            "Any Monero pool that takes your wallet address as the login. Port 443 usually means TLS. Pool balance only shows for the two pools above."
          )}
        </p>
      </div>
      {chosen ? (
        <PoolSetup
          preset={chosen}
          live={
            chosen.url === pool || poolFor(pool)?.id === chosen.id
              ? {
                  thresholdXmr: poolData?.pool && !poolData.pool.unavailable && poolData.pool.id === chosen.id ? poolData.pool.payoutThresholdXmr : null,
                  netProblem,
                }
              : undefined
          }
        />
      ) : null}
      <div className="field">
        <label>CPU use — {threads}%</label>
        <input className="range" type="range" min={10} max={100} step={5} value={threads} onChange={(e) => setThreads(Number(e.target.value))} />
        <p className="faint" style={{ fontSize: ".8rem", margin: ".35rem 0 0" }}>50% keeps most computers cool and usable.</p>
      </div>
      <button className="btn btn-primary" type="button" onClick={save} disabled={!dirty}>
        <Save size={16} className="ic" /> Save
      </button>
      {status ? (
        <div className={`notice ${status.ok ? "notice-ok" : "notice-danger"}`} style={{ marginTop: ".75rem" }}>
          {status.text}
        </div>
      ) : null}
    </div>
  );
}

function Earnings({ totalHs, xmrPerDay, poolData, now }: { totalHs: number; xmrPerDay: number; poolData: PoolData | null; now: number }) {
  const [watts, setWatts] = useState(DEFAULT_POWER_W);
  const [priceKwh, setPriceKwh] = useState(DEFAULT_PRICE_KWH);
  const net = poolData?.network;
  const price = poolData?.priceUsd ?? null;
  const incomeUsd = price ? xmrPerDay * price : null;
  const powerUsd = totalHs ? (watts / 1000) * 24 * priceKwh : 0;
  const pool = poolData?.pool;

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Earnings</h3>
      {pool && !pool.unavailable ? (
        <dl className="grid grid-2" style={{ gap: ".5rem", margin: "0 0 1rem" }}>
          <Item label="Pending at pool" value={xmr(pool.pendingXmr)} />
          <Item label="Paid to you" value={xmr(pool.paidXmr)} />
          <Item label="Pool sees" value={formatHashrate(pool.hashrate)} />
          <Item label="Last share" value={pool.lastShareAt ? ago(pool.lastShareAt, now) : "—"} />
          <Item label="Pays out at" value={pool.payoutThresholdXmr ? xmr(pool.payoutThresholdXmr) : "—"} />
          <Item
            label="Next payout"
            value={pool.payoutThresholdXmr && xmrPerDay ? waitText(pool.payoutThresholdXmr - pool.pendingXmr, xmrPerDay) : "—"}
          />
        </dl>
      ) : pool?.unavailable ? (
        <p className="muted">{pool.name} has no record for this address yet. It appears after the first accepted share there.</p>
      ) : (
        <p className="muted">Pool balance shows for SupportXMR and MoneroOcean. For other pools, check the pool&apos;s own site.</p>
      )}
      {pool && !pool.unavailable && pool.minPayoutXmr && pool.payoutThresholdXmr && pool.payoutThresholdXmr > pool.minPayoutXmr ? (
        <p className="faint" style={{ fontSize: ".8rem", margin: "-.4rem 0 .9rem" }}>
          {pool.name} can pay from {xmr(pool.minPayoutXmr)} ({xmrPerDay ? waitText(pool.minPayoutXmr, xmrPerDay) : "sooner"}). Lower it in Settings on{" "}
          <a href={pool.statsUrl} target="_blank" rel="noreferrer noopener">
            {pool.name}&apos;s site
          </a>
          .
        </p>
      ) : null}

      <div className="hr" />
      <p className="muted" style={{ marginBottom: ".5rem" }}>
        Estimate at your current live hashrate ({formatHashrate(totalHs)}):
      </p>
      <dl className="grid grid-2" style={{ gap: ".5rem", margin: 0 }}>
        <Item label="XMR per day" value={totalHs ? xmr(xmrPerDay, 8) : "—"} />
        <Item label="Income per day" value={incomeUsd !== null && totalHs ? usd(incomeUsd) : "—"} />
        <Item label="Electricity per day" value={totalHs ? usd(powerUsd) : "—"} />
        <Item label="Profit per day" value={incomeUsd !== null && totalHs ? usd(incomeUsd - powerUsd) : "—"} />
      </dl>
      <div className="row" style={{ gap: ".75rem", marginTop: ".75rem", flexWrap: "wrap" }}>
        <label className="faint" style={{ fontSize: ".8rem" }}>
          Extra power while mining (W){" "}
          <input className="input" style={{ width: 80, display: "inline-block", padding: ".3rem .5rem" }} type="number" min={0} value={watts} onChange={(e) => setWatts(Math.max(0, Number(e.target.value) || 0))} />
        </label>
        <label className="faint" style={{ fontSize: ".8rem" }}>
          $/kWh{" "}
          <input className="input" style={{ width: 80, display: "inline-block", padding: ".3rem .5rem" }} type="number" min={0} step={0.01} value={priceKwh} onChange={(e) => setPriceKwh(Math.max(0, Number(e.target.value) || 0))} />
        </label>
      </div>
      <p className="faint" style={{ fontSize: ".78rem", marginTop: ".75rem", marginBottom: 0 }}>
        Uses Monero&apos;s live difficulty{net ? ` (${(net.difficulty / 1e9).toFixed(1)} G)` : ""} and block reward
        {net ? ` (${net.blockRewardXmr.toFixed(3)} XMR)` : ""}, XMR at {price ? `$${price.toFixed(2)}` : "—"} (CoinGecko). Payout timing assumes this speed keeps up. Before pool fees
        and XMRig&apos;s 1% donation. An estimate, not income; not investment advice.
      </p>
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="faint" style={{ fontSize: ".75rem", textTransform: "uppercase", letterSpacing: ".06em" }}>{label}</dt>
      <dd className="mono" style={{ margin: 0, fontWeight: 600 }}>{value}</dd>
    </div>
  );
}

const PAIRING_SECONDS = 10 * 60;

function AddRig({ accountKey, now, rigCount }: { accountKey: string; now: number; rigCount: number }) {
  const createPairing = useMutation(api.mining.createPairing);
  const [pairing, setPairing] = useState<{ code: string; expiresAt: number; rigsBefore: number } | null>(null);
  const [error, setError] = useState("");
  // Clamped so a slightly-off device clock never shows more than the real 10 minutes.
  const left = pairing ? Math.min(PAIRING_SECONDS, Math.max(0, Math.round((pairing.expiresAt - now) / 1000))) : 0;
  // The code is single-use: once a new computer shows up, it has been used, so close the panel.
  const linked = pairing !== null && rigCount > pairing.rigsBefore;

  async function make() {
    setError("");
    try {
      const created = await createPairing({ key: accountKey });
      setPairing({ ...created, rigsBefore: rigCount });
    } catch (err) {
      setError(errorText(err));
    }
  }

  if (!pairing || left === 0 || linked) {
    return (
      <div className="row" style={{ gap: ".5rem" }}>
        {error ? <span className="badge badge-danger">{error}</span> : null}
        <button className="btn btn-primary btn-sm" type="button" onClick={make}>
          <Plus size={15} className="ic" /> Add a rig
        </button>
      </div>
    );
  }

  return (
    <div className="card" style={{ width: "100%" }}>
      <div className="row spread" style={{ flexWrap: "wrap", gap: ".5rem" }}>
        <strong>Link a computer</strong>
        <span className="badge badge-warn">
          Code expires in {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </span>
      </div>
      <div className="row" style={{ gap: "1.25rem", alignItems: "center", flexWrap: "wrap", marginTop: ".5rem" }}>
        <div style={{ flex: "1 1 320px" }}>
          <p className="muted" style={{ marginTop: 0 }}>
            On the computer that will mine (with <a href="https://nodejs.org/en/download" target="_blank" rel="noreferrer noopener">Node.js</a> installed),
            download the agent, open a terminal in your Downloads folder and run:
          </p>
          <a className="btn btn-ghost btn-sm" href="/download/onemining-agent.mjs" download style={{ marginBottom: ".75rem" }}>
            <Download size={14} className="ic" /> Download onemining-agent.mjs
          </a>
          <CopyLine text={`node onemining-agent.mjs pair ${pairing.code}`} />
          <CopyLine text="node onemining-agent.mjs start" />
        </div>
        <div className="guide-art" style={{ flex: "0 0 auto" }}>
          <PairArt size={170} code={pairing.code} expires={`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`} />
        </div>
      </div>
      <p className="faint" style={{ fontSize: ".8rem", marginBottom: 0 }}>
        The agent downloads the official XMRig from GitHub, checks its SHA-256, and starts mining with the settings on this page.
        Windows Defender often flags miners; the agent tells you which single folder to exclude if that happens.{" "}
        <a href="/start-mining#antivirus">Step-by-step help</a>.
      </p>
    </div>
  );
}

function CopyLine({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="code-row" style={{ display: "flex", alignItems: "center", gap: ".5rem", marginBottom: ".5rem" }}>
      <pre className="code" style={{ margin: 0, flex: 1 }}>{text}</pre>
      <button
        className="btn btn-ghost btn-sm"
        type="button"
        onClick={() => {
          void navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        <Copy size={14} className="ic" /> {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

type RigRow = NonNullable<ReturnType<typeof useQuery<typeof api.mining.dashboard>>>["rigs"][number];

function RigCard({ accountKey, rig, now }: { accountKey: string; rig: RigRow; now: number }) {
  const sendCommand = useMutation(api.mining.sendCommand);
  const removeRig = useMutation(api.mining.removeRig);
  const [showChart, setShowChart] = useState(false);
  const [error, setError] = useState("");
  const status = rig.status;
  const seen = status ? now - status.lastSeenAt < ONLINE_MS : false;
  const state = !status || !seen ? "offline" : status.state;
  const dot = state === "mining" ? "dot-ok" : state === "error" ? "dot-danger" : "dot-warn";
  const label = { mining: "Mining", starting: "Starting", stopped: "Stopped", error: "Error", offline: "Offline" }[state];
  const accept = status?.sharesTotal ? ((status.sharesGood ?? 0) / status.sharesTotal) * 100 : null;

  async function command(type: "stop" | "start" | "restart") {
    setError("");
    try {
      await sendCommand({ key: accountKey, rigId: rig.id, type });
    } catch (err) {
      setError(errorText(err));
    }
  }

  return (
    <div className="card rig-card" id={`rig-${rig.id}`}>
      <div className="row spread" style={{ flexWrap: "wrap", gap: ".75rem" }}>
        <div>
          <div className="row" style={{ gap: ".5rem" }}>
            <span className={`dot ${dot}`} />
            <strong style={{ fontSize: "1.1rem" }}>{rig.name}</strong>
            <span className={`badge ${state === "mining" ? "badge-ok" : state === "error" ? "badge-danger" : "badge-warn"}`}>{label}</span>
            {rig.pending.length ? <span className="badge">Sending: {rig.pending.join(", ")}</span> : null}
          </div>
          <div className="faint" style={{ fontSize: ".82rem", marginTop: ".2rem" }}>
            <Cpu size={12} className="ic" /> {rig.cpu ?? rig.platform} · {rig.platform}
            {status?.minerVersion ? ` · XMRig ${status.minerVersion.replace(/^v/, "")}` : ""}
            {status && !seen && status.lastSeenAt ? ` · last seen ${ago(status.lastSeenAt, now)}` : ""}
          </div>
        </div>
        <div className="row" style={{ gap: ".4rem" }}>
          {state === "mining" || state === "starting" ? (
            <>
              <button className="btn btn-ghost btn-sm" type="button" onClick={() => command("restart")}>
                <RotateCcw size={14} className="ic" /> Restart
              </button>
              <button className="btn btn-danger btn-sm" type="button" onClick={() => command("stop")}>
                <Power size={14} className="ic" /> Stop
              </button>
            </>
          ) : (
            <button className="btn btn-primary btn-sm" type="button" disabled={state === "offline"} onClick={() => command("start")} title={state === "offline" ? "Start the agent on this computer first" : undefined}>
              <Play size={14} className="ic" /> Start
            </button>
          )}
          <button
            className="btn btn-ghost btn-sm"
            type="button"
            aria-label="Remove rig"
            onClick={async () => {
              if (window.confirm(`Remove "${rig.name}"? Its agent will stop reporting. You can link it again later.`)) {
                await removeRig({ key: accountKey, rigId: rig.id }).catch((err) => setError(errorText(err)));
              }
            }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {state === "offline" && !status ? (
        <p className="muted" style={{ marginBottom: 0 }}>
          Linked. Run <span className="kbd">node onemining-agent.mjs start</span> on this computer to begin.
        </p>
      ) : (
        <div className="grid grid-4 rig-stats" style={{ marginTop: "1rem", gap: ".75rem" }}>
          <Item label="Hashrate (1 min)" value={seen ? formatHashrate(status?.hashrate60s ?? status?.hashrate10s) : "—"} />
          <Item label="Average (15 min)" value={seen && status?.hashrate15m ? formatHashrate(status.hashrate15m) : "—"} />
          <Item label="Shares accepted" value={status?.sharesTotal ? `${status.sharesGood ?? 0} / ${status.sharesTotal}${accept !== null ? ` (${accept.toFixed(0)}%)` : ""}` : "—"} />
          <Item label="Uptime" value={seen ? formatDuration(status?.uptimeSec) : "—"} />
          <Item label="CPU threads" value={status?.threads ? String(status.threads) : "—"} />
          <Item label="Pool" value={status?.pool ?? "—"} />
          <Item label="Pool ping" value={status?.pingMs ? `${status.pingMs} ms` : "—"} />
          <Item label="Huge pages" value={status?.hugePages === undefined ? "—" : status.hugePages ? "On" : "Off"} />
        </div>
      )}
      {/* The phone can only reach a computer that's awake with the agent running. */}
      {state === "offline" && status ? (
        <p className="faint" style={{ fontSize: ".82rem", margin: ".75rem 0 0" }}>
          Offline: this computer is asleep, off, without internet, or the terminal window running the agent was closed. Your phone can&apos;t wake it; on that computer run{" "}
          <span className="kbd">node onemining-agent.mjs start</span> on it again. <a href="/start-mining#keep-mining">Keep it mining →</a>
        </p>
      ) : null}
      {status?.message && state === "error" ? <div className="notice notice-danger" style={{ marginTop: ".75rem" }}>{status.message}</div> : null}
      {/* e.g. "Can't reach the pool": the agent is running and XMRig keeps retrying. */}
      {status?.message && state === "starting" ? <div className="notice notice-warn" style={{ marginTop: ".75rem" }}>{status.message}</div> : null}
      {/* Old agents let MoneroOcean switch XMRig to other coins' algorithms; the current one pins rx/0. */}
      {seen && status?.algo && status.algo !== "rx/0" ? (
        <div className="notice notice-warn" style={{ marginTop: ".75rem" }}>
          This computer is mining <b>{status.algo}</b>, not Monero (rx/0), so it&apos;s running an old copy of the agent. Update it: stop it,
          download the new file, start it again. No need to remove this rig or link it again.{" "}
          <a href="/start-mining#update">Show me how (2 min)</a>
        </div>
      ) : null}
      {error ? <div className="notice notice-danger" style={{ marginTop: ".75rem" }}>{error}</div> : null}

      {status ? (
        <div style={{ marginTop: ".75rem" }}>
          <button className="btn btn-ghost btn-sm" type="button" onClick={() => setShowChart((v) => !v)}>
            {showChart ? "Hide" : "Show"} hashrate history
          </button>
          {showChart ? <RigHistory accountKey={accountKey} rigId={rig.id} /> : null}
        </div>
      ) : null}
    </div>
  );
}

function RigHistory({ accountKey, rigId }: { accountKey: string; rigId: Id<"rigs"> }) {
  // Rounded to the minute so the query args stay stable between renders.
  const [since] = useState(() => Math.floor((Date.now() - 6 * 3600_000) / 60_000) * 60_000);
  const rows = useQuery(api.mining.rigHistory, { key: accountKey, rigId, since });
  const values = useMemo(() => (rows ?? []).map((row) => Math.round(row.hashrate)), [rows]);
  const times = useMemo(() => (rows ?? []).map((row) => row.at), [rows]);
  if (rows === undefined) return <p className="muted">Loading…</p>;
  if (values.length < 2) return <p className="muted">History builds up once a minute while mining.</p>;
  return (
    <div style={{ marginTop: ".75rem" }}>
      <LineChart data={values} times={times} label={`rig-${rigId}`} unit=" H/s" />
      <p className="faint" style={{ fontSize: ".78rem", margin: ".25rem 0 0" }}>
        Last 6 hours, one point per minute ({values.length} points). Kept for 3 days.
      </p>
    </div>
  );
}

function AccountKeyCard({ accountKey, onSignOut }: { accountKey: string; onSignOut: () => void }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="card account-key-card">
      <strong className="row" style={{ gap: ".4rem" }}>
        <KeyRound size={15} className="ic" /> Account key
      </strong>
      <p className="faint">
        Your login on other devices. Keep it secret like a password and save it in a password manager; we can&apos;t recover it.
      </p>
      {shown ? <CopyLine text={accountKey} /> : null}
      <div className="row" style={{ gap: ".5rem" }}>
        <button className="btn btn-ghost btn-sm" type="button" onClick={() => setShown((v) => !v)}>
          {shown ? "Hide key" : "Show key"}
        </button>
        <button
          className="btn btn-ghost btn-sm"
          type="button"
          onClick={() => {
            if (window.confirm("Sign out on this device? Make sure you saved your account key first.")) onSignOut();
          }}
        >
          <LogOut size={14} className="ic" /> Sign out
        </button>
      </div>
    </div>
  );
}
