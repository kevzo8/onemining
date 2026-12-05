import { BRAND } from "../app/brand";
import { LogoMark } from "./LogoMark";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <a className="brand" href="/" style={{ marginBottom: ".75rem" }}>
              <LogoMark size={30} />
              {BRAND.name}
            </a>
            <p className="faint" style={{ margin: ".75rem 0 0", maxWidth: "36ch", fontSize: ".85rem" }}>
              Home mining made clear: the official miner, your own wallet, live numbers you can trust.
            </p>
          </div>
          <div>
            <h4>Product</h4>
            <a href="/dashboard">Dashboard</a>
            <a href="/start-mining">How to mine</a>
            <a href="/profit">Calculator</a>
          </div>
          <div>
            <h4>Learn</h4>
            <a href="/learn">Mining basics</a>
            <a href="/learn#glossary">Glossary</a>
            <a href="/map">How it works</a>
            <a href="/pools">Pools &amp; payouts</a>
          </div>
          <div>
            <h4>Find miners</h4>
            <a href="https://minerpicks.com" target="_blank" rel="noopener">
              MinerPicks <small>compare miners and prices</small>
            </a>
            <a href="https://oneminers.com" target="_blank" rel="noopener">
              OneMiners <small>buy mining hardware</small>
            </a>
          </div>
          <div>
            <h4>Sources</h4>
            <a href="https://github.com/xmrig/xmrig/releases" target="_blank" rel="noreferrer noopener">XMRig releases</a>
            <a href="https://www.getmonero.org" target="_blank" rel="noreferrer noopener">getmonero.org</a>
            <a href="https://www.supportxmr.com" target="_blank" rel="noreferrer noopener">SupportXMR</a>
          </div>
        </div>
        <p className="faint" style={{ margin: "2rem 0 0", fontSize: ".78rem", borderTop: "1px solid var(--stroke)", paddingTop: "1.25rem" }}>
          {BRAND.disclaimer} Network data: SupportXMR · prices: CoinGecko. We never ask for seed phrases or private keys.
        </p>
      </div>
    </footer>
  );
}
