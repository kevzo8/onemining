import type { Metadata } from "next";
import {
  BookOpen,
  Calculator,
  Check,
  Compass,
  Cpu,
  Eye,
  EyeOff,
  Gift,
  Globe,
  Home,
  Infinity as InfinityIcon,
  LayoutDashboard,
  Receipt,
  Scale,
  Timer,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { pageMetadata } from "../../lib/site";
import { FlowDiagram } from "../../components/HowItWorks";

export const metadata: Metadata = pageMetadata({
  title: "How crypto mining works, and why Monero",
  description:
    "Crypto mining made easy: the journey of a mined Monero (XMR) coin in six simple steps, why Monero is the coin a home computer can really mine (CPU-friendly RandomX, private by default, never-ending block reward) compared with Bitcoin, and what OneMining can and can't see.",
  path: "/map",
});

const JOURNEY = [
  { icon: Cpu, title: "Your computer guesses", text: "The agent runs the official XMRig, which makes thousands of guesses (hashes) a second." },
  { icon: Users, title: "The pool collects", text: "Your best guesses go to the pool as shares, alongside thousands of other miners." },
  { icon: Gift, title: "Someone wins a draw", text: "About every 2 minutes a guess somewhere wins a Monero block and its reward." },
  { icon: Receipt, title: "The prize is split", text: "When the pool wins, it shares the reward by how many shares each miner sent." },
  { icon: Wallet, title: "Paid to your wallet", text: "Once your balance passes the pool's minimum, it pays your own address automatically." },
  { icon: Zap, title: "You pay for power", text: "Your electricity bill is the cost. The calculator shows if the coins cover it." },
];

const WHY_MONERO = [
  { icon: Cpu, title: "Made for ordinary computers", text: "Monero's RandomX algorithm is designed for the CPU every laptop and PC already has. No ASIC or graphics-card rig needed." },
  { icon: Scale, title: "Fair to small miners", text: "Specialised machines barely help on RandomX, so mining stays spread across ordinary people instead of a few big mining farms." },
  { icon: EyeOff, title: "Private by default", text: "Every payment hides the sender, the receiver and the amount. On Bitcoin, all of that is public forever." },
  { icon: InfinityIcon, title: "The reward never runs out", text: "Since 2022 every block pays at least 0.6 XMR, forever, so there will always be something to mine." },
  { icon: Timer, title: "Fast, steady blocks", text: "A new block about every 2 minutes (Bitcoin: about 10), so pools find rewards often and your balance grows steadily." },
  { icon: Globe, title: "Open and community-run", text: "Running since 2014, fully open source, with no company, premine or token sale behind it." },
];

const VS = [
  { k: "Mined with", xmr: "The CPU in any computer", btc: "Specialised ASIC machines" },
  { k: "Can a laptop earn?", xmr: "Yes, a little each day", btc: "Practically nothing" },
  { k: "Payments are", xmr: "Private by default", btc: "Public on the blockchain" },
  { k: "New block every", xmr: "About 2 minutes", btc: "About 10 minutes" },
  { k: "Block reward ends?", xmr: "No: at least 0.6 XMR forever", btc: "Yes, around the year 2140" },
];

const SEES = ["Hashrate, shares and uptime of each linked computer", "Each computer's name, system and CPU model", "Your public Monero receive address", "The settings you choose (pool, CPU limit)"];
const NEVER = ["Your seed phrase or private keys", "Your coins: the pool pays your wallet directly", "Your files, browsing or anything else on the computer", "Your name or email: there are no accounts to sign up for"];

const PAGES = [
  { icon: Home, name: "Home", href: "/", what: "What OneMining is, live Monero stats, FAQ" },
  { icon: Compass, name: "How to mine", href: "/start-mining", what: "The 10-minute illustrated setup guide" },
  { icon: Calculator, name: "Calculator", href: "/profit", what: "What your computer would earn, explained simply" },
  { icon: LayoutDashboard, name: "Dashboard", href: "/dashboard", what: "Your computers, live, with stop and start" },
  { icon: BookOpen, name: "Learn", href: "/learn", what: "Mining basics, safety rules and a glossary" },
  { icon: Wallet, name: "Pools & payouts", href: "/pools", what: "SupportXMR vs MoneroOcean, fees and payout waits" },
];

export default function MapPage() {
  return (
    <main className="container" style={{ paddingBottom: "2rem" }}>
      <section className="page-hero">
        <span className="eyebrow">How it works</span>
        <h1 className="display">
          From your computer <span className="grad-text">to your wallet</span>
        </h1>
        <p className="lead">The whole path of a mined coin in six steps, why we mine Monero, what travels where, and what we can and can&apos;t see.</p>
      </section>

      <section className="section" style={{ paddingTop: "1rem" }}>
        <div className="section-head">
          <span className="eyebrow">Step by step</span>
          <h2 className="h2">The journey of a mined coin</h2>
        </div>
        <ol className="journey">
          {JOURNEY.map((step, i) => {
            const Icon = step.icon;
            return (
              <li key={step.title} className={`card journey-step ${i === JOURNEY.length - 1 ? "is-cost" : ""}`}>
                <div className="journey-top">
                  <span className="journey-icon">
                    <Icon size={22} />
                  </span>
                  <span className="journey-num">{i + 1}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            );
          })}
        </ol>
        <div className="notice keep-hint" style={{ marginTop: "1rem" }}>
          <b>Step 1 only happens while your computer is on, awake, online, and the terminal window running the agent is open.</b> Your phone
          is the remote: it can stop and start mining, but can&apos;t wake a sleeping computer.{" "}
          <a href="/start-mining#keep-mining">What to leave open, and sleep settings for laptops and desktops →</a>
        </div>
      </section>

      <section className="section" id="why-monero">
        <div className="section-head">
          <span className="eyebrow">Why Monero?</span>
          <h2 className="h2">The one coin your own computer can really mine</h2>
          <p className="lead">
            There are thousands of cryptocurrencies, but most are mined with expensive machines or can&apos;t be mined at all. Monero (XMR) is
            different, and that&apos;s why OneMining is built around it.
          </p>
        </div>
        <div className="why-grid">
          {WHY_MONERO.map((w) => {
            const Icon = w.icon;
            return (
              <div key={w.title} className="card">
                <span className="journey-icon">
                  <Icon size={20} />
                </span>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            );
          })}
        </div>

        <div className="card" style={{ marginTop: "1rem", overflowX: "auto" }}>
          <table className="table pool-table vs-table">
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">On a home computer</span>
                </th>
                <th scope="col">Monero (XMR)</th>
                <th scope="col">Bitcoin (BTC)</th>
              </tr>
            </thead>
            <tbody>
              {VS.map((row) => (
                <tr key={row.k}>
                  <th scope="row">{row.k}</th>
                  <td>{row.xmr}</td>
                  <td>{row.btc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="faint" style={{ fontSize: ".82rem", marginTop: ".75rem" }}>
          To be fair: Monero&apos;s price swings like any crypto, and because of its privacy some exchanges don&apos;t list it in some
          countries. Mining it still pays straight to your own wallet either way.
        </p>
      </section>

      <section className="section">
        <div className="section-head">
          <span className="eyebrow">The big picture</span>
          <h2 className="h2">What travels between the pieces</h2>
          <p className="lead">Tap Work, Money or Stats &amp; control to see each path.</p>
        </div>
        <FlowDiagram />
      </section>

      <section className="section">
        <div className="section-head">
          <span className="eyebrow">Privacy</span>
          <h2 className="h2">What OneMining can and can&apos;t see</h2>
        </div>
        <div className="grid grid-2">
          <div className="card">
            <h3 className="sees-title">
              <Eye size={18} /> We see
            </h3>
            <ul className="sees-list">
              {SEES.map((s) => (
                <li key={s}>
                  <Check size={16} className="ok" /> {s}
                </li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h3 className="sees-title">
              <EyeOff size={18} /> We never see
            </h3>
            <ul className="sees-list">
              {NEVER.map((s) => (
                <li key={s}>
                  <X size={16} className="no" /> {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <span className="eyebrow">Find your way</span>
          <h2 className="h2">Every page in OneMining</h2>
        </div>
        <div className="pages-grid">
          {PAGES.map((p) => {
            const Icon = p.icon;
            return (
              <a key={p.href} className="card card-hover page-link" href={p.href}>
                <span className="journey-icon">
                  <Icon size={20} />
                </span>
                <span>
                  <strong>{p.name}</strong>
                  <small>{p.what}</small>
                </span>
              </a>
            );
          })}
        </div>
      </section>
    </main>
  );
}
