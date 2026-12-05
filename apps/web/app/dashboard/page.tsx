import type { Metadata } from "next";
import { pageMetadata } from "../../lib/site";
import { ConvexClientProvider } from "../../components/ConvexClientProvider";
import { Dashboard } from "../../components/Dashboard";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Mining dashboard",
    description: "Your rigs, live hashrate, shares, pool balance and remote control.",
    path: "/dashboard",
  }),
  robots: { index: false, follow: true },
};

export default function DashboardPage() {
  return (
    <main className="container" style={{ paddingBottom: "3rem" }}>
      <section className="page-hero dash-hero" style={{ paddingBottom: ".5rem" }}>
        <span className="live-pill">
          <span className="pulse" /> Live from your own rigs
        </span>
        <h1 className="display" style={{ fontSize: "clamp(2rem, 4.5vw, 3rem)" }}>
          Mining <span className="grad-text">dashboard</span>
        </h1>
        <p className="lead" style={{ marginTop: 0 }}>
          Every number comes from the agent on your computers, the pool, or the Monero network. Nothing is simulated.
        </p>
      </section>
      <div style={{ marginTop: "1.25rem" }}>
        <ConvexClientProvider>
          <Dashboard />
        </ConvexClientProvider>
      </div>
    </main>
  );
}
