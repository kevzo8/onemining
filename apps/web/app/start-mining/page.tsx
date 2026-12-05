import type { Metadata } from "next";
import { pageMetadata } from "../../lib/site";
import { Settings2 } from "lucide-react";
import { Guide } from "../../components/Guide";
import { MiningKit } from "../../components/MiningKit";
import { JsonLd } from "../../components/JsonLd";
import { absoluteUrl } from "../../lib/site";

// Step-by-step structured data. Keep in sync with the step titles in components/Guide.tsx.
const HOWTO_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to mine Monero on your own computer",
  description: "Get a Monero wallet, link your computer to the OneMining dashboard, and start mining with the official, verified XMRig.",
  totalTime: "PT10M",
  estimatedCost: { "@type": "MonetaryAmount", currency: "USD", value: "0" },
  tool: [{ "@type": "HowToTool", name: "A Windows, macOS or Linux computer" }, { "@type": "HowToTool", name: "Node.js" }],
  step: [
    ["Get a free Monero wallet", "wallet"],
    ["Open your dashboard and get a pairing code", "dashboard"],
    ["Install Node.js on the computer that will mine", "node"],
    ["Download the agent and link your computer", "pair"],
    ["Let your antivirus allow the miner", "antivirus"],
    ["Start mining and watch it live", "start"],
    ["Get paid", "paid"],
  ].map(([name, id], i) => ({ "@type": "HowToStep", position: i + 1, name, url: absoluteUrl(`/start-mining#${id}`) })),
};

export const metadata: Metadata = {
  ...pageMetadata({
    title: "How to mine Monero, step by step (10-minute guide)",
    description: "A free, illustrated 7-step guide to mining Monero on Windows, macOS or Linux: get a wallet, link your computer, and start mining with the official, verified XMRig. Watch it live on your phone.",
    path: "/start-mining",
  }),
};

export default function StartMining() {
  return (
    <main className="container" style={{ maxWidth: 980, paddingBottom: "2rem" }}>
      <JsonLd data={HOWTO_SCHEMA} />
      <section className="page-hero">
        <span className="eyebrow">Step-by-step guide</span>
        <h1 className="display">
          Start mining Monero <span className="grad-text">in about 10 minutes</span>
        </h1>
        <p className="lead">
          Seven short steps, one at a time. Pick your computer below and every command is ready to copy. Your progress is saved on this
          device.
        </p>
      </section>

      <Guide />

      <section className="section" style={{ paddingTop: "4rem" }}>
        <details className="card">
          <summary style={{ cursor: "pointer", fontWeight: 700, listStyle: "none" }}>
            <Settings2 size={16} className="ic" /> Advanced: run XMRig yourself, without the dashboard
          </summary>
          <p className="muted" style={{ marginTop: "1rem" }}>
            Download the official release from GitHub, check its SHA-256 against the release&apos;s SHA256SUMS, then use this ready-made config
            and start/stop scripts.
          </p>
          <MiningKit />
        </details>
      </section>
    </main>
  );
}
