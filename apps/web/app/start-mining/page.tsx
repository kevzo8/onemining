import type { Metadata } from "next";
import { Settings2 } from "lucide-react";
import { Guide } from "../../components/Guide";
import { MiningKit } from "../../components/MiningKit";

export const metadata: Metadata = {
  title: "How to mine Monero, step by step — OneMining",
  description: "A 10-minute illustrated guide: get a wallet, link your computer, and start mining Monero with the official, verified XMRig.",
};

export default function StartMining() {
  return (
    <main className="container" style={{ maxWidth: 980, paddingBottom: "2rem" }}>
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
