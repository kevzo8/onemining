"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Check, Clock, Copy, Download, ExternalLink, LayoutDashboard } from "lucide-react";
import { OsIcon, type Os } from "./OsIcon";
import { MiningArt, NodeArt, PairArt, PayoutArt, ShieldArt, TerminalArt, WalletArt } from "./Art";

const PROGRESS_KEY = "onemining.guide";

const OS_LABEL: Record<Os, string> = { windows: "Windows", mac: "macOS", linux: "Linux" };
const TERMINAL: Record<Os, string> = {
  windows: "Press Start, type PowerShell, and open it.",
  mac: "Press ⌘ Space, type Terminal, and open it.",
  linux: "Open your Terminal app (Ctrl Alt T on most systems).",
};
const SHELL: Record<Os, string> = { windows: "PowerShell", mac: "Terminal", linux: "Terminal" };
const OsContext = createContext<Os>("windows");
const CD: Record<Os, string> = { windows: "cd $HOME\\Downloads", mac: "cd ~/Downloads", linux: "cd ~/Downloads" };

function Copyable({ lines }: { lines: string[] }) {
  const [copied, setCopied] = useState(-1);
  const os = useContext(OsContext);
  return (
    <div className="terminal" style={{ marginTop: ".75rem" }}>
      <div className="terminal-bar">
        <i /> <i /> <i />
        <span className="terminal-os">
          <OsIcon os={os} size={12} /> {SHELL[os]} · {OS_LABEL[os]}
        </span>
      </div>
      <div style={{ padding: ".4rem 0" }}>
        {lines.map((line, index) => (
          <div key={line} className="row spread" style={{ padding: ".25rem .5rem .25rem 1rem", flexWrap: "nowrap" }}>
            <code style={{ color: "#cfe3d8", overflowX: "auto", whiteSpace: "nowrap" }}>
              <span className="p" style={{ color: "var(--accent)" }}>$ </span>
              {line}
            </code>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ padding: ".2rem .5rem", flexShrink: 0 }}
              onClick={() => {
                void navigator.clipboard.writeText(line);
                setCopied(index);
                setTimeout(() => setCopied(-1), 1400);
              }}
              aria-label={`Copy: ${line}`}
            >
              {copied === index ? <Check size={13} /> : <Copy size={13} />}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

type Step = { id: string; title: string; minutes: number; osSpecific?: boolean; art: ReactNode; body: (os: Os) => ReactNode };

const STEPS: Step[] = [
  {
    id: "wallet",
    title: "Get a free Monero wallet",
    minutes: 3,
    art: <WalletArt size={200} />,
    body: () => (
      <>
        <p className="muted">
          Your coins are paid straight to your own wallet. Install one of these official, free apps, create a new wallet, and{" "}
          <strong>write the seed words on paper</strong> (never a photo or a note app).
        </p>
        <div className="row" style={{ gap: ".5rem" }}>
          {[
            { name: "Cake Wallet", note: "phone + desktop", url: "https://cakewallet.com" },
            { name: "Feather", note: "desktop", url: "https://featherwallet.org" },
            { name: "Monero GUI", note: "official desktop", url: "https://www.getmonero.org/downloads/" },
          ].map((w) => (
            <a key={w.name} className="btn btn-ghost btn-sm" href={w.url} target="_blank" rel="noreferrer noopener">
              {w.name} <span className="faint">· {w.note}</span> <ExternalLink size={12} />
            </a>
          ))}
        </div>
        <p className="faint" style={{ fontSize: ".85rem", marginBottom: 0 }}>
          Then tap <strong>Receive</strong> and copy your address. It starts with 4 or 8 and is 95 characters long.
        </p>
      </>
    ),
  },
  {
    id: "dashboard",
    title: "Open your dashboard and get a pairing code",
    minutes: 1,
    art: <PairArt size={200} />,
    body: () => (
      <>
        <p className="muted">
          Create your dashboard (no email, no password), paste your Monero address, and click <strong>Add a rig</strong>. You&apos;ll get a
          code like <span className="kbd">K7P2-9QXM</span>, valid for 10 minutes.
        </p>
        <p className="faint" style={{ fontSize: ".85rem" }}>
          Save the account key it shows you in a password manager. It&apos;s how you open the dashboard on your phone.
        </p>
        <a className="btn btn-primary btn-sm" href="/dashboard" target="_blank" rel="noreferrer">
          <LayoutDashboard size={14} /> Open dashboard in a new tab
        </a>
      </>
    ),
  },
  {
    id: "node",
    osSpecific: true,
    title: "Install Node.js on the computer that will mine",
    minutes: 2,
    art: <NodeArt size={200} />,
    body: (os) => (
      <>
        <p className="muted">
          The OneMining agent runs on Node.js, a free program used by millions of developers. Choose the <strong>LTS</strong> version and click
          through the installer. Already have it? Skip this.
        </p>
        <a className="btn btn-ghost btn-sm" href="https://nodejs.org/en/download" target="_blank" rel="noreferrer noopener">
          nodejs.org/en/download <ExternalLink size={12} />
        </a>
        {os === "linux" ? (
          <p className="faint" style={{ fontSize: ".85rem", marginBottom: 0 }}>On Linux you can also use your package manager (version 20 or newer).</p>
        ) : null}
      </>
    ),
  },
  {
    id: "pair",
    osSpecific: true,
    title: "Download the agent and link your computer",
    minutes: 1,
    art: <TerminalArt size={200} />,
    body: (os) => (
      <>
        <p className="muted">Download the agent (one small file), then open a terminal. {TERMINAL[os]}</p>
        <a className="btn btn-primary btn-sm" href="/download/onemining-agent.mjs" download>
          <Download size={14} /> Download onemining-agent.mjs
        </a>
        <p className="muted" style={{ margin: "1rem 0 0" }}>Paste these, replacing the code with yours:</p>
        <Copyable lines={[CD[os], "node onemining-agent.mjs pair K7P2-9QXM"]} />
        <p className="faint" style={{ fontSize: ".85rem", marginBottom: 0 }}>
          You&apos;ll see <span className="ok" style={{ color: "var(--ok)" }}>✔ Linked</span>. Your computer now appears on the dashboard.
        </p>
      </>
    ),
  },
  {
    id: "antivirus",
    osSpecific: true,
    title: "Let your antivirus allow the miner",
    minutes: 2,
    art: <ShieldArt size={200} />,
    body: (os) =>
      os === "windows" ? (
        <>
          <p className="muted">
            Windows Defender removes almost every crypto miner, including genuine ones, because malware often hides them. The agent only
            installs XMRig after checking its SHA-256 against the official list. If you&apos;re comfortable, exclude this one folder:
          </p>
          <ol className="muted" style={{ paddingLeft: "1.2rem", lineHeight: 1.8 }}>
            <li>Open <strong>Windows Security</strong> → <strong>Virus &amp; threat protection</strong></li>
            <li>Under settings, click <strong>Manage settings</strong> → scroll to <strong>Exclusions</strong></li>
            <li>
              <strong>Add an exclusion</strong> → <strong>Folder</strong> → <span className="kbd">C:\Users\YOU\.onemining\xmrig</span>
            </li>
          </ol>
          <p className="faint" style={{ fontSize: ".85rem", marginBottom: 0 }}>
            We never change antivirus settings for you. Skip this and the agent will stop and tell you if it gets blocked.
          </p>
        </>
      ) : (
        <p className="muted" style={{ marginBottom: 0 }}>
          Usually nothing to do on {OS_LABEL[os]}. If a security tool blocks XMRig, allow the folder <span className="kbd">~/.onemining/xmrig</span>.
          On macOS, if you see &quot;cannot be opened&quot;, allow it under System Settings → Privacy &amp; Security.
        </p>
      ),
  },
  {
    id: "start",
    osSpecific: true,
    title: "Start mining and watch it live",
    minutes: 1,
    art: <MiningArt size={200} />,
    body: () => (
      <>
        <p className="muted">In the same terminal:</p>
        <Copyable lines={["node onemining-agent.mjs start"]} />
        <p className="muted" style={{ marginTop: ".9rem" }}>
          The first start downloads and verifies XMRig (about 3 MB). Within a minute your dashboard shows <strong>Mining</strong>, your
          hashrate, and your first accepted shares. Keep the window open; close it or press <span className="kbd">Ctrl C</span> to stop.
        </p>
      </>
    ),
  },
  {
    id: "paid",
    title: "Get paid",
    minutes: 0,
    art: <PayoutArt size={200} />,
    body: () => (
      <p className="muted" style={{ marginBottom: 0 }}>
        Your balance grows at the pool and shows on your dashboard. The pool sends it to your wallet once it reaches the pool&apos;s payout
        threshold, which you can lower on the pool&apos;s own site. At laptop speed that can take weeks, and that&apos;s normal.
      </p>
    ),
  },
];

const TROUBLE = [
  {
    q: "“node” is not recognized / command not found",
    a: "Node.js isn't installed yet, or the terminal was open before you installed it. Install the LTS version from nodejs.org, then close and reopen the terminal.",
  },
  {
    q: "The agent says my antivirus removed the miner",
    a: "Add the folder exclusion from step 5, then run the start command again. The agent downloads a fresh copy and checks it again.",
  },
  {
    q: "“That pairing code is wrong or expired”",
    a: "Codes last 10 minutes and work once. Click Add a rig on the dashboard for a new one.",
  },
  {
    q: "My hashrate seems low",
    a: "Raise the CPU use on the dashboard (it starts at 50%), close heavy apps, and keep the laptop plugged in. On Windows, running the agent once as administrator and then restarting enables “huge pages”, often 20–30% faster.",
  },
  {
    q: "Mining, but no accepted shares yet",
    a: "A slow computer can take a few minutes for its first share. If it stays at zero for 15 minutes, check the pool line on the dashboard and your internet connection.",
  },
  {
    q: "My rig shows Offline",
    a: "The agent window was closed or the computer went to sleep. Turn off sleep while mining, then run the start command again.",
  },
];

export function Guide() {
  const [os, setOs] = useState<Os>("windows");
  const [done, setDone] = useState<string[]>([]);

  useEffect(() => {
    const ua = navigator.userAgent;
    setOs(/Mac/i.test(ua) ? "mac" : /Linux|X11/i.test(ua) && !/Android/i.test(ua) ? "linux" : "windows");
    try {
      setDone(JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "[]"));
    } catch {
      setDone([]);
    }
  }, []);

  const toggle = (id: string) =>
    setDone((current) => {
      const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      return next;
    });

  const pct = Math.round((done.length / STEPS.length) * 100);
  const total = STEPS.reduce((sum, step) => sum + step.minutes, 0);

  return (
    <>
      <div className="card sticky-progress">
        <div className="row spread" style={{ marginBottom: ".55rem", flexWrap: "wrap", gap: ".6rem" }}>
          <strong style={{ fontSize: ".92rem" }}>
            {done.length === STEPS.length ? "All done. Happy mining!" : `Step ${Math.min(done.length + 1, STEPS.length)} of ${STEPS.length}`}
            <span className="faint" style={{ fontWeight: 500 }}> · about {total} minutes in total</span>
          </strong>
          <div className="row" style={{ gap: ".3rem" }} role="tablist" aria-label="Your computer">
            {(Object.keys(OS_LABEL) as Os[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={os === key}
                className={`btn btn-sm os-tab ${os === key ? "btn-primary" : "btn-ghost"}`}
                onClick={() => setOs(key)}
              >
                <OsIcon os={key} size={15} /> {OS_LABEL[key]}
              </button>
            ))}
          </div>
        </div>
        <div className="progress" aria-label={`${pct}% complete`}>
          <i style={{ width: `${pct}%` }} />
        </div>
      </div>

      <OsContext.Provider value={os}>
      <div className="guide">
        {STEPS.map((step, index) => {
          const isDone = done.includes(step.id);
          return (
            <div key={step.id} id={step.id} className={`guide-step ${isDone ? "done" : ""}`}>
              <div className="guide-num">{isDone ? <Check size={20} /> : index + 1}</div>
              <div className="card guide-card">
                <div>
                  <h3>
                    {step.title}
                    {step.osSpecific ? (
                      <span className="time-chip os-chip">
                        <OsIcon os={os} size={12} /> {OS_LABEL[os]}
                      </span>
                    ) : null}
                    {step.minutes ? (
                      <span className="time-chip">
                        <Clock size={12} /> {step.minutes} min
                      </span>
                    ) : null}
                  </h3>
                  {step.body(os)}
                  <div>
                    <button type="button" className="check-btn" onClick={() => toggle(step.id)}>
                      <Check size={14} /> {isDone ? "Done" : "Mark as done"}
                    </button>
                  </div>
                </div>
                <div className="guide-art">{step.art}</div>
              </div>
            </div>
          );
        })}
      </div>
      </OsContext.Provider>

      <section className="section" style={{ paddingTop: "4rem" }}>
        <div className="section-head">
          <span className="eyebrow">Troubleshooting</span>
          <h2 className="h2">If something doesn&apos;t work</h2>
        </div>
        <div className="faq">
          {TROUBLE.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <div>{item.a}</div>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
