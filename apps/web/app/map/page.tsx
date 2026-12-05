import { MiningFlow } from "../../components/MiningFlow";

const APPMAP = [
  { name: "Home", href: "/", what: "Overview, live network stats, product preview, FAQ" },
  { name: "How to mine", href: "/start-mining", what: "Illustrated 7-step guide with copy-paste commands and troubleshooting" },
  { name: "Calculator", href: "/profit", what: "Earnings vs electricity with live Monero difficulty and price" },
  { name: "Dashboard", href: "/dashboard", what: "Live rigs, hashrate, shares, pool balance, remote stop/start" },
  { name: "Learn", href: "/learn", what: "Mining explained simply, safety rules, searchable glossary" },
  { name: "Map", href: "/map", what: "This diagram and page map" },
];

export default function MapPage() {
  return (
    <main className="container" style={{ paddingBottom: "2rem" }}>
      <section className="page-hero">
        <span className="eyebrow">How it all connects</span>
        <h1 className="display">
          From your CPU <span className="grad-text">to your wallet</span>
        </h1>
        <p className="lead">The whole path of a mined coin in one diagram, plus a map of every page in OneMining.</p>
      </section>

      <h2 className="section-title">How mining works (flow)</h2>
      <MiningFlow />

      <h2 className="section-title">App map</h2>
      <div className="grid grid-2">
        {APPMAP.map((m) => (
          <a key={m.name} className="card card-hover" href={m.href} style={{ color: "var(--text)" }}>
            <strong>{m.name}</strong>
            <p className="muted" style={{ margin: ".3rem 0 0", fontSize: ".9rem" }}>{m.what}</p>
          </a>
        ))}
      </div>
    </main>
  );
}
