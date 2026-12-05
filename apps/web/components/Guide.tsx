"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { BatteryCharging, Check, Clock, Copy, Download, ExternalLink, LayoutDashboard, Lock, MoonStar, Plug, X } from "lucide-react";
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
    a: "The computer went to sleep, lost its internet, restarted, or the agent window was closed. Your phone can't wake it. Turn off sleep while plugged in (see “Keep it mining” above), then run the start command again.",
  },
];

// What it takes for a computer to keep mining, and what the phone can and can't do. The phone only
// talks to the dashboard; the agent picks commands up on its next report (every 10 s), so a computer
// that's asleep, off or without the agent running can't be reached.
const PHONE_CAN = [
  "Stop, start and restart mining on any rig",
  "Change the CPU limit and the pool for every rig",
  "See hashrate, shares, pool balance and payouts live",
  "Do it from anywhere, on any phone browser. Closing your phone changes nothing on the computers.",
];
const PHONE_CANT = [
  "Turn on a computer that's off, or wake one that's asleep",
  "Restart the agent if its terminal window was closed or the computer restarted",
  "Reach a computer that has lost its internet connection",
];

const SLEEP_SETTINGS: Record<Os, { desktop: ReactNode; laptop: ReactNode; lid: ReactNode }> = {
  windows: {
    desktop: (
      <>
        <strong>Settings</strong> → <strong>System</strong> → <strong>Power</strong> (or Power &amp; battery) → <strong>Screen and sleep</strong> →
        set &ldquo;put my device to sleep after&rdquo; to <strong>Never</strong>.
      </>
    ),
    laptop: (
      <>
        Same place: set &ldquo;<strong>When plugged in</strong>, put my device to sleep after&rdquo; to <strong>Never</strong>. Leave the
        battery setting as it is.
      </>
    ),
    lid: (
      <>
        Press Start, type <strong>Control Panel</strong> → <strong>Hardware and Sound</strong> → <strong>Power Options</strong> →{" "}
        <strong>Choose what closing the lid does</strong> → &ldquo;When I close the lid&rdquo;, <strong>Plugged in</strong>:{" "}
        <strong>Do nothing</strong> → Save changes.
      </>
    ),
  },
  mac: {
    desktop: (
      <>
        <strong>System Settings</strong> → <strong>Energy</strong> → turn on <strong>Prevent automatic sleeping when the display is off</strong>.
      </>
    ),
    laptop: (
      <>
        <strong>System Settings</strong> → <strong>Battery</strong> → <strong>Options</strong> → turn on{" "}
        <strong>Prevent automatic sleeping on power adapter when the display is off</strong>.
      </>
    ),
    lid: (
      <>
        A MacBook sleeps when you close the lid, whatever the settings, unless it&apos;s plugged in with an external display, keyboard and
        mouse attached (&ldquo;clamshell mode&rdquo;). Otherwise keep the lid open; the screen can still turn off.
      </>
    ),
  },
  linux: {
    desktop: (
      <>
        <strong>Settings</strong> → <strong>Power</strong> → turn off <strong>Automatic Suspend</strong> (GNOME; other desktops have the same
        switch under Power).
      </>
    ),
    laptop: (
      <>
        <strong>Settings</strong> → <strong>Power</strong> → <strong>Automatic Suspend</strong> → turn it off for <strong>Plugged In</strong>.
      </>
    ),
    lid: (
      <>
        In <span className="kbd">/etc/systemd/logind.conf</span> set <span className="kbd">HandleLidSwitchExternalPower=ignore</span>, then
        restart (or run <span className="kbd">sudo systemctl restart systemd-logind</span>).
      </>
    ),
  },
};

const LOCK_KEYS: Record<Os, string[]> = { windows: ["⊞ Win", "L"], mac: ["Ctrl", "⌘", "Q"], linux: ["Super", "L"] };
const SLEEP_LABEL: Record<Os, string> = {
  windows: "When plugged in, sleep after",
  mac: "Prevent sleeping on power adapter",
  linux: "Automatic suspend (plugged in)",
};
const WALK_KEY = "onemining.walkaway";

// "Before you walk away": six visual, tickable cards. Ticks are a personal checklist kept in this
// browser only; the dashboard's own Mining badge is the real proof the rig is running.
function WalkAwayChecklist({ os }: { os: Os }) {
  const [done, setDone] = useState<number[]>([]);
  useEffect(() => {
    try {
      setDone(JSON.parse(sessionStorage.getItem(WALK_KEY) ?? "[]"));
    } catch {
      setDone([]);
    }
  }, []);
  const save = (next: number[]) => {
    setDone(next);
    sessionStorage.setItem(WALK_KEY, JSON.stringify(next));
  };
  const toggle = (i: number) => save(done.includes(i) ? done.filter((x) => x !== i) : [...done, i]);

  const mac = os === "mac";
  const steps: { title: string; text: ReactNode; visual: ReactNode; warn?: boolean }[] = [
    {
      title: "Plug it in",
      text: <>Laptops only. On battery, mining drains it in hours and the laptop slows itself down.</>,
      visual: (
        <div className="wa-vis wa-row">
          <Plug size={26} />
          <span className="wa-pill wa-ok">
            <BatteryCharging size={15} /> Charging
          </span>
        </div>
      ),
    },
    {
      title: "Sleep: Never",
      text: <>One-time setting, steps below. The screen may turn off; the computer must not sleep.</>,
      visual: (
        <div className="wa-vis wa-setting">
          <MoonStar size={18} />
          <span>{SLEEP_LABEL[os]}</span>
          <b className="wa-select">{os === "windows" ? "Never ▾" : "On"}</b>
        </div>
      ),
    },
    {
      title: "Start the agent",
      text: (
        <>
          Open {SHELL[os]} and run these two lines. Skip it if the window is already printing <b>● mining</b>.
        </>
      ),
      visual: <Copyable lines={[CD[os], "node onemining-agent.mjs start"]} />,
    },
    {
      title: "Dashboard says Mining",
      text: <>Check on your phone or here. This is the proof it&apos;s really working.</>,
      visual: (
        <div className="wa-vis wa-row wa-rig">
          <span className="dot dot-ok" /> <b>Your computer</b>
          <span className="wa-pill wa-ok">MINING</span>
        </div>
      ),
    },
    {
      title: `Minimise ${SHELL[os]}, don't close it`,
      text: mac ? (
        <>Click the yellow button (or ⌘ M). The red one closes it and stops mining.</>
      ) : (
        <>Click &ldquo;–&rdquo;. The &ldquo;×&rdquo; closes it and stops mining.</>
      ),
      warn: true,
      visual: mac ? (
        <div className="wa-vis wa-window is-mac">
          <span className="wa-light wa-red wa-no" aria-label="Close: don't" />
          <span className="wa-light wa-yellow wa-yes" aria-label="Minimise: yes" />
          <span className="wa-light wa-green" />
          <span className="wa-title">Terminal</span>
        </div>
      ) : (
        <div className="wa-vis wa-window">
          <span className="wa-title">{SHELL[os]}</span>
          <span className="wa-btn wa-yes" aria-label="Minimise: yes">
            –<small>Yes</small>
          </span>
          <span className="wa-btn">□</span>
          <span className="wa-btn wa-no" aria-label="Close: don't">
            ×<small>No</small>
          </span>
        </div>
      ),
    },
    {
      title: "Lock the screen (optional)",
      text: <>Fine to do. Don&apos;t log out, shut down or restart: those close the window.</>,
      visual: (
        <div className="wa-vis wa-row">
          <Lock size={22} />
          {LOCK_KEYS[os].map((k, i) => (
            <span key={k} className="wa-keys">
              {i ? <span className="faint">+</span> : null}
              <span className="kbd">{k}</span>
            </span>
          ))}
        </div>
      ),
    },
  ];
  const count = done.filter((i) => i < steps.length).length;
  const all = count === steps.length;

  return (
    <div className="card wa-card" style={{ marginBottom: "1rem" }}>
      <div className="row spread" style={{ flexWrap: "wrap", gap: ".6rem", marginBottom: ".9rem" }}>
        <h3 style={{ margin: 0 }}>Before you walk away</h3>
        <div className="row" style={{ gap: ".6rem" }}>
          <span className={`badge ${all ? "badge-ok" : ""}`}>{all ? "Ready to walk away" : `${count} of ${steps.length} done`}</span>
          {count ? (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => save([])}>
              Start over
            </button>
          ) : null}
        </div>
      </div>
      <div className="progress" aria-hidden="true" style={{ marginBottom: "1rem" }}>
        <i style={{ width: `${(count / steps.length) * 100}%` }} />
      </div>
      <ol className="wa-grid">
        {steps.map((step, i) => {
          const isDone = done.includes(i);
          return (
            <li key={step.title} className={`wa-step ${isDone ? "is-done" : ""} ${step.warn ? "is-warn" : ""}`}>
              <div className="wa-head">
                <span className="wa-num" aria-hidden="true">
                  {isDone ? <Check size={14} strokeWidth={3} /> : i + 1}
                </span>
                <b>{step.title}</b>
              </div>
              {step.visual}
              <p>{step.text}</p>
              <button type="button" className={`wa-tick ${isDone ? "on" : ""}`} aria-pressed={isDone} onClick={() => toggle(i)}>
                <Check size={14} /> {isDone ? "Done" : "Tap when done"}
              </button>
            </li>
          );
        })}
      </ol>
      <p className="faint" style={{ fontSize: ".85rem", margin: ".9rem 0 0" }}>
        After a restart (Windows updates included), the agent doesn&apos;t start by itself: do step 3 again. Your rig, settings and history
        are kept.
      </p>
    </div>
  );
}

function KeepMining({ os }: { os: Os }) {
  const s = SLEEP_SETTINGS[os];
  return (
    <section className="section" id="keep-mining" style={{ paddingTop: "4rem" }}>
      <div className="section-head">
        <span className="eyebrow">Keep it mining</span>
        <h2 className="h2">What your computer needs, and what your phone can do</h2>
        <p className="lead">
          Your phone is the remote; your computer does the mining. The remote only works while the computer is on, awake, online, and the{" "}
          {SHELL[os]} window running the agent is still open. Laptop or desktop, the rules are the same.
        </p>
      </div>

      <div className="card" style={{ marginBottom: "1rem" }}>
        <h3 style={{ marginTop: 0 }}>What is &ldquo;the agent window&rdquo;?</h3>
        <p className="muted" style={{ marginTop: 0 }}>
          It&apos;s the <strong style={{ color: "var(--text)" }}>{SHELL[os]}</strong> window where you typed{" "}
          <span className="kbd">node onemining-agent.mjs start</span>. While it&apos;s mining it keeps printing lines like these:
        </p>
        <pre className="agent-sample">{`  xmrig │ use pool pool.supportxmr.com:443  TLSv1.3
  xmrig │ new job from pool.supportxmr.com:443 algo rx/0
● mining 2.41 kH/s · shares 148/148 accepted · 8 threads`}</pre>
        <p className="muted" style={{ marginBottom: 0 }}>
          That window <em>is</em> the miner. Nothing else needs to be open: not the browser, not the dashboard, not this page. Close that
          window and mining stops; minimise it and mining carries on.
        </p>
      </div>

      <WalkAwayChecklist os={os} />

      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <div className="card">
          <h3 className="sees-title" style={{ marginTop: 0 }}>
            <OsIcon os={os} size={17} /> Desktop: stop it sleeping
          </h3>
          <p className="muted" style={{ margin: 0 }}>{s.desktop}</p>
          <p className="faint" style={{ fontSize: ".85rem", margin: ".7rem 0 0" }}>
            The monitor can switch off; only the computer itself has to stay awake.
          </p>
        </div>
        <div className="card">
          <h3 className="sees-title" style={{ marginTop: 0 }}>
            <OsIcon os={os} size={17} /> Laptop: stop it sleeping
          </h3>
          <p className="muted" style={{ margin: 0 }}>{s.laptop}</p>
          <p className="muted" style={{ margin: ".8rem 0 0" }}>
            <b style={{ color: "var(--text)" }}>Mining with the lid closed:</b> {s.lid}
          </p>
          <p className="faint" style={{ fontSize: ".85rem", margin: ".7rem 0 0" }}>
            A closed laptop cools worse. Keep it on a hard surface, never in a bag, and use a lower CPU limit (50% or less).
          </p>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: "1rem", alignItems: "start" }}>
        <div className="card">
          <h3 className="sees-title" style={{ marginTop: 0 }}>
            <Check size={18} /> From your phone you can
          </h3>
          <ul className="sees-list">
            {PHONE_CAN.map((t) => (
              <li key={t}>
                <Check size={16} className="ok" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3 className="sees-title" style={{ marginTop: 0 }}>
            <X size={18} /> Your phone can&apos;t
          </h3>
          <ul className="sees-list">
            {PHONE_CANT.map((t) => (
              <li key={t}>
                <X size={16} className="no" /> {t}
              </li>
            ))}
          </ul>
          <p className="faint" style={{ fontSize: ".85rem", margin: ".5rem 0 0" }}>
            Commands reach a computer within about 10 seconds. A rig shows <strong>Offline</strong> after 30 seconds without a report.
            Tip: press <strong>Stop</strong> rather than closing the agent window, so you can start it again from your phone.
          </p>
        </div>
      </div>
    </section>
  );
}

const RENAME: Record<Os, string> = {
  windows: 'Move-Item -Force "onemining-agent (1).mjs" onemining-agent.mjs',
  mac: 'mv -f "onemining-agent (1).mjs" onemining-agent.mjs',
  linux: 'mv -f "onemining-agent (1).mjs" onemining-agent.mjs',
};

// How to swap in a new copy of the agent. The link to the dashboard lives in ~/.onemining/agent.json,
// not in the downloaded file, so replacing the file keeps the same rig, settings and history.
function UpdateAgent({ os }: { os: Os }) {
  return (
    <section className="section" id="update" style={{ paddingTop: "4rem" }}>
      <div className="section-head">
        <span className="eyebrow">Already mining?</span>
        <h2 className="h2">Update the agent</h2>
        <p className="lead">
          When we release a new agent, swap the file and start it again. It takes about two minutes.{" "}
          <strong>Don&apos;t remove your rig and don&apos;t link it again</strong>: the link is saved on your computer, not in the file, so the
          new copy carries on as the same rig with the same history.
        </p>
      </div>
      <ol className="update-steps">
        <li>
          <b>Stop the old agent.</b>
          <span className="muted">
            Click its window and press <span className="kbd">Ctrl C</span>. Wait for <em>&ldquo;Stopped. Nothing is mining now.&rdquo;</em> Keep
            the window open; you&apos;ll use it again in step 3.
          </span>
        </li>
        <li>
          <b>Download the new copy.</b>
          <span className="muted">It goes to your Downloads folder, next to the old one.</span>
          <a className="btn btn-primary btn-sm" href="/download/onemining-agent.mjs" download style={{ width: "fit-content" }}>
            <Download size={14} /> Download onemining-agent.mjs
          </a>
          <span className="faint" style={{ fontSize: ".85rem" }}>
            If your browser named it <span className="kbd">onemining-agent (1).mjs</span>, paste this in the window to replace the old file
            with it (skip it if there&apos;s no &ldquo;(1)&rdquo;):
          </span>
          <Copyable lines={[CD[os], RENAME[os]]} />
        </li>
        <li>
          <b>Start it again.</b>
          <span className="muted">Same window, same command as always:</span>
          <Copyable lines={[CD[os], "node onemining-agent.mjs start"]} />
        </li>
        <li>
          <b>Check it worked.</b>
          <span className="muted">
            Within a minute your dashboard shows <strong>Mining</strong> again. On MoneroOcean, the agent window should say{" "}
            <span className="kbd">algo rx/0</span> next to <span className="kbd">POOL #1</span>, not <span className="kbd">algo auto</span>.
          </span>
        </li>
      </ol>
    </section>
  );
}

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
        <KeepMining os={os} />
        <UpdateAgent os={os} />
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
