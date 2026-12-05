import type { Metadata } from "next";
import { pageMetadata } from "../../lib/site";
import { ProfitCalculator } from "../../components/ProfitCalculator";
import { MiningBasics } from "../../components/MiningBasics";
import { getMoneroNetwork } from "../../lib/network";

export const revalidate = 300;

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Monero mining calculator: what would your computer earn?",
    description: "Free Monero (XMR) mining calculator using today's live difficulty, block reward and price. See profit per day after pool fee and electricity, with hashrate, watts and $/kWh explained in plain English.",
    path: "/profit",
  }),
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
