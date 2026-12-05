import type { Metadata } from "next";
import { pageMetadata } from "../../lib/site";
import { Ban, Calculator, Cpu, KeyRound, ShieldCheck, Users, Wallet, Zap } from "lucide-react";
import { MiningArt, PayoutArt, ShieldArt } from "../../components/Art";
import { GlossarySearch } from "../../components/GlossarySearch";
import { GLOSSARY, SAFETY } from "../../content/education";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Crypto mining explained simply",
    description: "What crypto mining is, how pools and wallets work, whether mining at home pays, and how to stay safe, in plain words with a searchable glossary.",
    path: "/learn",
  }),
};

const BASICS = [
  { icon: Cpu, title: "Your computer solves puzzles", body: "Mining means your processor tries billions of guesses to help secure the Monero network. That's all “hashing” is." },
  { icon: Users, title: "A pool shares the rewards", body: "Alone you'd almost never win a block. A pool combines many miners and pays each a share, minus a small fee." },
  { icon: Wallet, title: "Coins go to your wallet", body: "The pool pays Monero (XMR) straight to your own wallet address. Nobody else holds your coins." },
  { icon: Zap, title: "Electricity is the cost", body: "Your computer uses more power while mining. Whether you come out ahead depends on your power price." },
];

const WORTH = [
  { icon: Calculator, title: "A laptop earns cents per day", body: "Usually about the same as, or less than, the extra electricity. Check today's numbers in the calculator." },
  { icon: Zap, title: "Cheap power changes things", body: "Solar, included-in-rent power, or winter heat you'd want anyway can tip it positive." },
  { icon: Ban, title: "Phones can't do it", body: "Far too slow, they overheat, and app stores don't allow it. Use your phone as the remote control." },
];

export default function Learn() {
  return (
    <main className="container" style={{ paddingBottom: "2rem" }}>
      <section className="page-hero">
        <span className="eyebrow">Learn</span>
        <h1 className="display">
          Crypto mining, <span className="grad-text">explained simply</span>
        </h1>
        <p className="lead">Five minutes of reading and you&apos;ll know more than most people who mine. No jargon, no hype.</p>
      </section>

      <section className="grid grid-2" style={{ alignItems: "center", gap: "2rem" }}>
        <div className="grid" style={{ gap: ".8rem" }}>
          {BASICS.map((item) => (
            <div key={item.title} className="card" style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
              <span className="feature-icon" style={{ margin: 0, flexShrink: 0 }}>
                <item.icon size={20} />
              </span>
              <div>
                <strong>{item.title}</strong>
                <p className="muted" style={{ margin: ".3rem 0 0", fontSize: ".93rem" }}>{item.body}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="card card-glow" style={{ display: "grid", placeItems: "center", gap: "1rem", padding: "2rem" }}>
          <MiningArt size={320} />
          <PayoutArt size={320} />
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <span className="eyebrow">Is it worth it?</span>
          <h2 className="h2">The honest answer</h2>
        </div>
        <div className="feature-grid">
          {WORTH.map((item) => (
            <div key={item.title} className="card">
              <span className="feature-icon">
                <item.icon size={20} />
              </span>
              <strong>{item.title}</strong>
              <p className="muted" style={{ margin: ".4rem 0 0", fontSize: ".93rem" }}>{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="grid grid-2" style={{ alignItems: "center", gap: "2rem" }}>
          <div className="card" style={{ display: "grid", placeItems: "center", padding: "2rem" }}>
            <ShieldArt size={300} />
          </div>
          <div>
            <span className="eyebrow">
              <ShieldCheck size={14} /> Stay safe
            </span>
            <h2 className="h2">Rules that protect your coins</h2>
            <ul className="stack" style={{ listStyle: "none", padding: 0 }}>
              {SAFETY.map((rule) => (
                <li key={rule} className="row" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
                  <KeyRound size={16} color="var(--accent)" style={{ marginTop: 4, flexShrink: 0 }} />
                  <span className="muted">{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" id="glossary">
        <div className="section-head">
          <span className="eyebrow">Glossary</span>
          <h2 className="h2">Every word, in plain English</h2>
          <p className="lead">
            Crypto doesn&apos;t have to be complicated. From blockchain and proof-of-work to seed phrases and payout thresholds, every term
            you&apos;ll meet, A to Z.
          </p>
        </div>
        <GlossarySearch terms={GLOSSARY} />
      </section>

      <section className="section">
        <div className="cta-band">
          <h2 className="h2" style={{ marginTop: 0 }}>Ready to try it?</h2>
          <p className="lead" style={{ margin: "0 auto 1.5rem" }}>The guide walks you through every click.</p>
          <a className="btn btn-primary btn-lg" href="/start-mining">
            <Zap size={18} /> Start the guide
          </a>
        </div>
      </section>
    </main>
  );
}
