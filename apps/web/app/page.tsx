import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Calculator,
  Eye,
  KeyRound,
  LayoutDashboard,
  Power,
  ShieldCheck,
  Smartphone,
  Wallet,
  Zap,
} from "lucide-react";
import { MiningArt, PairArt, WalletArt } from "../components/Art";
import { DashboardMock, PhoneMock } from "../components/Mockups";
import { formatHashrate, getMoneroNetwork, xmrPerDay } from "../lib/network";
import { JsonLd } from "../components/JsonLd";

export const revalidate = 300;

const EXAMPLE_HS = 2410; // measured on a real 16 GB laptop at 50% CPU
const EXAMPLE_WATTS = 65;
const EXAMPLE_KWH = 0.07;

const FEATURES = [
  { icon: LayoutDashboard, title: "Live dashboard", body: "Hashrate, accepted shares, uptime and a 6-hour chart for every computer, updating in real time." },
  { icon: Power, title: "Remote control", body: "Stop, start or restart any rig from your phone. Change the CPU limit and every rig picks it up in seconds." },
  { icon: ShieldCheck, title: "Verified miner only", body: "The agent installs the official XMRig and only if its SHA-256 matches the published list. Nothing bundled." },
  { icon: Wallet, title: "Real pool balance", body: "Pending and paid XMR straight from the pool's own records, not an estimate." },
  { icon: Calculator, title: "Honest numbers", body: "Earnings from today's network difficulty and price, set against your electricity. Losses shown as losses." },
  { icon: KeyRound, title: "Your keys, never ours", body: "We only ever see your public address. No seed phrases, no private keys, no custody of your coins." },
];

// Crypto buzzwords in plain English: discoverable terms, explained without hype.
const DECODED = [
  { term: "Cryptocurrency", plain: "Digital money that no bank runs. Monero (XMR) is one; Bitcoin is another." },
  { term: "Blockchain", plain: "A public record book of every payment, copied on thousands of computers so nobody can fake it." },
  { term: "Proof-of-work mining", plain: "Computers race to solve a puzzle that seals the next page of that book. Winners earn new coins." },
  { term: "Hashrate", plain: "How many puzzle guesses your computer makes per second. A laptop does a few thousand (kH/s)." },
  { term: "Mining pool", plain: "Thousands of miners team up and split the rewards, so you earn small steady amounts instead of almost never winning alone." },
  { term: "Self-custody wallet", plain: "An app where only you hold the keys to your coins. Not your keys, not your coins, so we never ask for them." },
  { term: "ASIC & GPU rigs", plain: "Expensive, loud mining machines. You don't need one: Monero is built for the ordinary CPU in your computer." },
  { term: "Privacy coin", plain: "Monero hides who paid whom and how much, by default, like cash does." },
  { term: "Passive income?", plain: "Honest answer: small, and maybe less than your power bill. The calculator shows your real numbers before you start." },
];

const FAQ = [
  {
    q: "Why Monero and not Bitcoin?",
    a: "Bitcoin is mined by specialised ASIC machines, so a laptop would earn practically nothing. Monero's RandomX algorithm is designed for ordinary CPUs, so the computer you already own can take part fairly. It's also private by default and its block reward never runs out.",
    link: { href: "/map#why-monero", label: "Why Monero, in plain words" },
  },
  {
    q: "Will I make money?",
    a: "Probably not much, and possibly less than your electricity costs. A typical laptop earns a few cents of Monero a day. OneMining shows the exact numbers for your setup before and while you mine, so you can decide.",
  },
  {
    q: "Is it safe for my computer?",
    a: "The default uses 50% of your CPU, which keeps most computers cool and usable. You can change it any time, and stop mining instantly from the dashboard or with Ctrl+C.",
  },
  {
    q: "Why does my antivirus complain?",
    a: "Mining software is often flagged because malware hides miners on other people's computers. OneMining only installs the official XMRig after checking its SHA-256 against the developer's published list, and never touches your antivirus. If you trust it, you can exclude one folder yourself.",
  },
  {
    q: "Where do my coins go?",
    a: "Straight from the mining pool to your own Monero wallet. OneMining never holds your coins and never asks for your seed phrase or private keys.",
  },
  {
    q: "When do I actually get paid?",
    a: "When your balance at the pool reaches its payout amount. On SupportXMR the lowest is 0.1 XMR, which takes a typical laptop more than a year. On MoneroOcean it's 0.003 XMR, about two weeks. You can switch with one tap in your dashboard.",
    link: { href: "/pools", label: "Compare the pools and see your wait" },
  },
  {
    q: "Can I mine on my phone?",
    a: "No. Phones are far too slow, overheat, and app stores don't allow it. Use your phone to watch and control the computers that mine.",
  },
  {
    q: "Does my computer have to stay on? Can a laptop mine with the lid closed?",
    a: "Laptop or desktop, it must be on, awake, online, and the terminal window where you ran “node onemining-agent.mjs start” must stay open (minimised is fine, closed is not). Nothing else needs to be open. The screen can be off and the computer locked. A closed lid works only if you set the laptop not to sleep when closed (macOS needs an external display for that), and it runs hotter, so use a lower CPU limit. Your phone can stop, start and change rigs from anywhere, but it can't wake a sleeping computer or restart an agent whose window was closed.",
    link: { href: "/start-mining#keep-mining", label: "Sleep settings for Windows, macOS and Linux" },
  },
  {
    q: "What does it cost?",
    a: "OneMining is free. The pool keeps a small fee (0.6% on SupportXMR, 0% on MoneroOcean, which charges a network fee on small payouts instead) and XMRig keeps its standard 1% developer donation. All shown up front.",
  },
];

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
};

function usd(value: number) {
  const sign = value < 0 ? "−" : "";
  return `${sign}$${Math.abs(value).toFixed(3)}`;
}

export default async function Home() {
  const net = await getMoneroNetwork();
  const exampleXmr = net ? xmrPerDay(EXAMPLE_HS, net) : null;
  const exampleUsd = exampleXmr !== null && net?.priceUsd ? exampleXmr * net.priceUsd : null;
  const power = (EXAMPLE_WATTS / 1000) * 24 * EXAMPLE_KWH;
  const example = { xmrPerDay: exampleXmr, usdPerDay: exampleUsd };

  return (
    <main>
      <JsonLd data={FAQ_SCHEMA} />
      <div className="container" style={{ position: "relative" }}>
        <div className="orb orb-a" />
        <div className="orb orb-b" />

        <section className="hero-premium">
          <div>
            <span className="live-pill reveal">
              <span className="pulse" /> Monero network live{net ? ` · block ${net.height.toLocaleString("en-US")}` : ""}
            </span>
            <h1 className="display reveal reveal-2">
              Crypto mining, <span className="grad-text">made easy.</span>
            </h1>
            <p className="lead reveal reveal-3">
              Mine Monero (XMR) on the laptop or PC you already own. No mining rig, no exchange account, no jargon. OneMining sets up the
              official miner for you, sends rewards straight to your own wallet, and gives you a live dashboard you can control from your
              phone. Honest numbers, no hype.
            </p>
            <div className="hero-actions reveal reveal-4">
              <a className="btn btn-primary btn-lg" href="/start-mining">
                <Zap size={18} /> Start mining
              </a>
              <a className="btn btn-ghost btn-lg" href="/dashboard">
                <LayoutDashboard size={18} /> Open dashboard
              </a>
            </div>
            <div className="hero-proof reveal reveal-4">
              <span>
                <BadgeCheck size={16} color="var(--ok)" /> Official XMRig
              </span>
              <span>
                <ShieldCheck size={16} color="var(--ok)" /> SHA-256 verified
              </span>
              <span>
                <KeyRound size={16} color="var(--ok)" /> Your wallet, your coins
              </span>
              <span>
                <Power size={16} color="var(--ok)" /> Stop anytime
              </span>
            </div>
          </div>

          <div className="showcase reveal reveal-3">
            <DashboardMock example={example} />
            <PhoneMock example={example} />
          </div>
        </section>
        <p className="faint" style={{ fontSize: ".75rem", textAlign: "right", margin: "0 0 2rem" }}>
          Preview with an example laptop at 2.41 kH/s; earnings use today&apos;s network.
        </p>

        {net ? (
          <div className="netstrip reveal" aria-label="Live Monero network">
            <div>
              <div className="k">XMR price</div>
              <div className="v">
                {net.priceUsd ? `$${net.priceUsd.toFixed(2)}` : "—"}{" "}
                {net.change24h !== null ? (
                  <small className={net.change24h >= 0 ? "up" : "down"} style={{ fontSize: ".75rem" }}>
                    {net.change24h >= 0 ? "▲" : "▼"} {Math.abs(net.change24h).toFixed(1)}%
                  </small>
                ) : null}
              </div>
            </div>
            <div>
              <div className="k">Network hashrate</div>
              <div className="v">{formatHashrate(net.hashrateHs)}</div>
            </div>
            <div>
              <div className="k">Difficulty</div>
              <div className="v">{(net.difficulty / 1e9).toFixed(1)} G</div>
            </div>
            <div>
              <div className="k">Block reward</div>
              <div className="v">{net.blockRewardXmr.toFixed(3)} XMR</div>
            </div>
            <div>
              <div className="k">Block time</div>
              <div className="v">2 min</div>
            </div>
          </div>
        ) : null}

        <section className="section">
          <div className="section-head center">
            <span className="eyebrow">How it works</span>
            <h2 className="h2">Mining in three steps</h2>
            <p className="lead">No command-line wizardry. Each step takes a couple of minutes, and the guide walks you through every click.</p>
          </div>
          <div className="steps3">
            {[
              { art: <WalletArt size={190} />, title: "Get a Monero wallet", body: "Install a free, official wallet app and copy your receive address. Your seed phrase stays on paper." },
              { art: <PairArt size={190} />, title: "Link your computer", body: "Open your dashboard, click Add a rig, and run the one-line pairing command it gives you." },
              { art: <MiningArt size={190} />, title: "Start and watch", body: "The agent installs the verified miner and starts. Watch hashrate and shares live, from any device." },
            ].map((step, index) => (
              <div key={step.title} className="card card-hover">
                <div className="step-art">{step.art}</div>
                <h3 style={{ margin: "0 0 .4rem", display: "flex", alignItems: "center" }}>
                  <span className="step-badge">{index + 1}</span>
                  {step.title}
                </h3>
                <p className="muted" style={{ margin: 0 }}>{step.body}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: "1.75rem" }}>
            <a className="btn btn-ghost" href="/start-mining">
              Read the full guide <ArrowRight size={16} />
            </a>
          </div>
        </section>

        <section className="section">
          <div className="section-head center">
            <span className="eyebrow">Crypto, decoded</span>
            <h2 className="h2">Crypto doesn&apos;t have to be complicated</h2>
            <p className="lead">
              Blockchain, proof-of-work, hashrate, self-custody: here&apos;s every buzzword you&apos;ll meet, in one plain sentence each. That&apos;s
              all you need to know to start mining.
            </p>
          </div>
          <div className="feature-grid decode-grid">
            {DECODED.map((d) => (
              <div key={d.term} className="card">
                <strong>{d.term}</strong>
                <p className="muted">{d.plain}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: "1.5rem" }}>
            <a className="btn btn-ghost" href="/learn#glossary">
              More in the glossary <ArrowRight size={16} />
            </a>
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <span className="eyebrow">Built in</span>
            <h2 className="h2">Everything a home miner needs</h2>
          </div>
          <div className="feature-grid">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="card card-hover">
                <span className="feature-icon">
                  <feature.icon size={20} />
                </span>
                <strong style={{ fontSize: "1.05rem" }}>{feature.title}</strong>
                <p className="muted" style={{ margin: ".45rem 0 0", fontSize: ".93rem" }}>{feature.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="grid grid-2" style={{ alignItems: "center", gap: "2rem" }}>
            <div>
              <span className="eyebrow">Honest math</span>
              <h2 className="h2">What a laptop earns today</h2>
              <p className="lead">
                We&apos;d rather you know before you start. Here&apos;s a typical laptop at today&apos;s Monero difficulty and price. Your numbers
                appear on your dashboard as soon as you mine.
              </p>
              <a className="btn btn-ghost" href="/profit" style={{ marginTop: "1rem" }}>
                <Calculator size={16} /> Try the calculator
              </a>
            </div>
            <div className="card card-glow" style={{ padding: "1.5rem" }}>
              <div className="row spread">
                <strong>Laptop · {formatHashrate(EXAMPLE_HS)} · ~{EXAMPLE_WATTS} W extra</strong>
                <span className="badge">per day</span>
              </div>
              <div className="stack" style={{ marginTop: "1rem" }}>
                {[
                  { k: "Monero mined", v: exampleXmr !== null ? `${exampleXmr.toFixed(6)} XMR` : "—" },
                  { k: "Worth today", v: exampleUsd !== null ? usd(exampleUsd) : "—" },
                  { k: `Electricity at $${EXAMPLE_KWH}/kWh`, v: usd(-power) },
                ].map((row) => (
                  <div key={row.k} className="row spread" style={{ borderBottom: "1px solid var(--stroke)", paddingBottom: ".7rem" }}>
                    <span className="muted">{row.k}</span>
                    <span className="mono" style={{ fontWeight: 700 }}>{row.v}</span>
                  </div>
                ))}
                <div className="row spread">
                  <strong>Result</strong>
                  <strong className={`mono ${exampleUsd !== null && exampleUsd - power >= 0 ? "up" : "down"}`} style={{ fontSize: "1.3rem" }}>
                    {exampleUsd !== null ? usd(exampleUsd - power) : "—"}
                  </strong>
                </div>
              </div>
              <p className="faint" style={{ fontSize: ".78rem", margin: "1rem 0 0" }}>
                Live difficulty from SupportXMR, price from CoinGecko. Before the 0.6% pool fee. Cheap or free power (solar, or heat you&apos;d
                want anyway) changes the picture. Not investment advice.
              </p>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="grid grid-2" style={{ alignItems: "center", gap: "2.5rem" }}>
            <div style={{ display: "grid", placeItems: "center" }}>
              <PhoneMock example={example} />
            </div>
            <div>
              <span className="eyebrow">
                <Smartphone size={14} /> On your phone
              </span>
              <h2 className="h2">Your rigs in your pocket</h2>
              <p className="lead">
                Open your dashboard on any phone to check hashrate, see your pool balance, or stop a rig that&apos;s running hot. Your
                computers do the mining; your phone is the remote.
              </p>
              <ul className="stack muted" style={{ paddingLeft: 0, listStyle: "none", marginTop: "1.25rem" }}>
                {[
                  { icon: Eye, text: "Live hashrate and shares for every computer" },
                  { icon: Power, text: "One-tap stop, start and restart" },
                  { icon: Activity, text: "Pool balance and payouts as they happen" },
                ].map((item) => (
                  <li key={item.text} className="row" style={{ gap: ".6rem" }}>
                    <span className="feature-icon" style={{ width: 32, height: 32, margin: 0 }}>
                      <item.icon size={16} />
                    </span>
                    {item.text}
                  </li>
                ))}
              </ul>
              <p className="faint" style={{ fontSize: ".8rem" }}>Works in your phone&apos;s browser today. Add it to your home screen for an app-like feel.</p>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="section-head center">
            <span className="eyebrow">FAQ</span>
            <h2 className="h2">Straight answers</h2>
          </div>
          <div className="faq" style={{ maxWidth: 820, margin: "0 auto" }}>
            {FAQ.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <div>
                  {item.a}
                  {"link" in item && item.link ? (
                    <>
                      {" "}
                      <a href={item.link.href}>{item.link.label} →</a>
                    </>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="cta-band">
            <h2 className="h2" style={{ marginTop: 0 }}>
              Ready to see your first share?
            </h2>
            <p className="lead" style={{ margin: "0 auto 1.75rem" }}>The guide takes about ten minutes, start to first share.</p>
            <div className="row" style={{ justifyContent: "center" }}>
              <a className="btn btn-primary btn-lg" href="/start-mining">
                <Zap size={18} /> Start the guide
              </a>
              <a className="btn btn-ghost btn-lg" href="/learn">
                Learn the basics first
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
