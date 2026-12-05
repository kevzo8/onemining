import type { Metadata } from "next";
import { ProfitCalculator } from "../../components/ProfitCalculator";
import { MiningBasics } from "../../components/MiningBasics";
import { getMoneroNetwork } from "../../lib/network";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Monero mining calculator — OneMining",
  description: "What your computer would earn mining Monero today, after pool fee and electricity, using live network difficulty and price.",
};

export default async function Profit() {
  const net = await getMoneroNetwork();
  const live = net ? { hashrateHs: net.hashrateHs, blockRewardXmr: net.blockRewardXmr, blockTimeSec: net.blockTimeSec, priceUsd: net.priceUsd } : null;
  return (
    <main className="container" style={{ paddingBottom: "2rem" }}>
      <section className="page-hero">
        <span className="eyebrow">Calculator</span>
        <h1 className="display">
          What would <span className="grad-text">your computer</span> earn?
        </h1>
        <p className="lead">
          Pick a computer or enter your own hashrate. We use today&apos;s Monero difficulty and price, subtract the pool fee and your
          electricity, and show the honest result, including when it&apos;s a loss. New to this?{" "}
          <a href="#mining-basics">Read the plain-English guide below</a>.
        </p>
      </section>
      <ProfitCalculator live={live} />
      <MiningBasics live={live} />
    </main>
  );
}
