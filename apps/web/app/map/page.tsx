import type { Metadata } from "next";
import { BookOpen, Calculator, Check, Compass, Cpu, Eye, EyeOff, Gift, Home, LayoutDashboard, Receipt, Users, Wallet, X, Zap } from "lucide-react";
import { pageMetadata } from "../../lib/site";
import { FlowDiagram } from "../../components/HowItWorks";

export const metadata: Metadata = pageMetadata({
  title: "How OneMining works, from your computer to your wallet",
  description:
    "The journey of a mined Monero coin in six simple steps, what travels between your computer, the pool, your wallet and the dashboard, and what OneMining can and can't see.",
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
        <p className="lead">The whole path of a mined coin in six steps, what travels where, and what we can and can&apos;t see.</p>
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
