import { SITE, absoluteUrl } from "../../lib/site";

// llms.txt: a plain-text summary for AI assistants (https://llmstxt.org). Facts only; no live
// numbers here, because those change every few minutes. The calculator page has today's values.
export const dynamic = "force-static";

export function GET() {
  const body = `# ${SITE.name}

> ${SITE.description}

${SITE.name} is a free, open-source helper for mining Monero (XMR) on a home computer's CPU. A small
agent installs the official XMRig miner, mines to a public pool (SupportXMR by default), and reports
live stats to a web dashboard that works on any phone or browser. Coins go straight from the pool to
the user's own wallet; ${SITE.name} never holds coins and never asks for seed phrases or private keys.

## Key pages

- [How to mine Monero, step by step](${absoluteUrl("/start-mining")}): 7 illustrated steps for Windows, macOS and Linux, about 10 minutes.
- [Monero mining calculator](${absoluteUrl("/profit")}): profit per day from live network difficulty, block reward and XMR price, minus pool fee and electricity. Includes a plain-English explanation of hashrate, watts and $/kWh.
- [Crypto mining explained simply](${absoluteUrl("/learn")}): what mining is, pools, wallets, whether it pays, safety rules and a glossary.
- [Pools and payouts](${absoluteUrl("/pools")}): SupportXMR vs MoneroOcean side by side (fees, minimum payouts, payout fees, pool size), pros and cons, and the wait until a first payout.
- [Dashboard](${absoluteUrl("/dashboard")}): live hashrate, shares, pool balance and remote stop/start for each linked computer.

## Why Monero (XMR)

- Built for ordinary CPUs: the RandomX proof-of-work algorithm gives specialised ASIC machines little advantage, so a laptop or PC can take part fairly. Bitcoin is mined by ASICs; a laptop would earn practically nothing.
- Private by default: payments hide the sender, receiver and amount.
- Tail emission: since 2022 every block pays at least 0.6 XMR, with no end date.
- Open source and community-run since 2014, with no premine or token sale.
- See [How crypto mining works, and why Monero](${absoluteUrl("/map#why-monero")}).

## Facts worth knowing

- Monero uses the RandomX algorithm, designed for ordinary CPUs. A new block is found about every 2 minutes (720 per day).
- Expected coins per day = (your hashrate ÷ network hashrate) × 720 × block reward.
- A typical laptop does roughly 2,000–3,000 H/s. At normal home electricity prices it usually earns less than the electricity it uses; the calculator shows the exact figure for given inputs.
- Electricity cost per day = watts × 24 ÷ 1000 × price per kWh.
- The default pool (SupportXMR) charges about 0.6% and pays from 0.1 XMR at the lowest. MoneroOcean, the one-click alternative, charges 0% and pays from 0.003 XMR, but small payouts pay the network fee (up to 0.0004 XMR). XMRig keeps a 1% developer donation.
- XMRig is downloaded from its official GitHub releases and used only if its SHA-256 matches the published checksums.
- Windows Defender often quarantines genuine XMRig because malware hides miners. ${SITE.name} never changes antivirus settings; the guide explains how a user can exclude one folder if they choose to.
- Phones cannot mine profitably; they are used to watch and control the computers that mine.

## Agent commands

- \`node onemining-agent.mjs pair CODE\`: link a computer using the code from the dashboard
- \`node onemining-agent.mjs start\`: install and verify XMRig if needed, mine, and report live
- \`node onemining-agent.mjs status\` / \`unpair\`

## Notes

Estimates only, not investment advice. Home mining often earns less than the electricity it uses.
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
