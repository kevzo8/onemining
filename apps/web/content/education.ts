export type Term = { term: string; plain: string };

export const GLOSSARY: Term[] = [
  { term: "Mining", plain: "Using computing power to secure a blockchain and earn rewards. On-device mining is possible technically, but usually not profitable and is not store-shippable." },
  { term: "Hashrate", plain: "How many guesses (hashes) per second your hardware does. More hashrate = bigger share of work. Unit like H/s, kH/s, MH/s, GH/s, TH/s." },
  { term: "Share", plain: "A piece of valid work you send to a pool. Pools pay based on shares; rejected/stale shares don't count." },
  { term: "Pool", plain: "A group of miners who combine work and split rewards. You pay a small pool fee. Stratum is the common protocol. Payout has a minimum." },
  { term: "Block reward", plain: "New coins + fees paid to whoever's work is included in a block." },
  { term: "Difficulty", plain: "How hard it is to find a block. Adjusts with total network hashrate." },
  { term: "Network hashrate", plain: "Total hashrate of everyone mining a coin. Your share = your hashrate / network hashrate." },
  { term: "ASIC", plain: "A chip built only for one mining algorithm. Efficient; expensive. CPU/GPU mining is usually not profitable vs ASICs." },
  { term: "CPU mining", plain: "Mining on a regular processor. Only sensible for CPU-friendly coins (e.g. Monero RandomX); still usually not profitable." },
  { term: "GPU mining", plain: "Mining on a graphics card. Only for GPU-minable coins; usually not profitable vs ASICs for SHA-256." },
  { term: "RandomX", plain: "Monero's CPU-friendly proof-of-work; resists ASICs. Still needs electricity; not income." },
  { term: "Wallet", plain: "Where rewards go. Self-custody (you hold keys) is safest. Never share seed phrases or private keys." },
  { term: "Seed phrase", plain: "12/24 (or Monero 25) words that restore a wallet. Write on paper only; never type, photo, cloud, or share." },
  { term: "Custodial vs self-custody", plain: "Custodial = a service holds your keys (custodial risk). Self-custody = you hold keys. Prefer self-custody." },
  { term: "Profitability", plain: "Estimated reward minus pool fee minus electricity. Estimate only; not income; not investment advice. Break-even electricity matters." },
  { term: "Electricity cost", plain: "kWh price you pay. Cheap electricity helps; phones/home often aren't profitable." },
  { term: "Pool fee", plain: "Small % the pool takes from rewards." },
  { term: "On-device mining", plain: "Mining on your own device. Not profitable; not store-shippable (Play bans / Apple rejects); can overheat + damage battery. Separate non-store variant only." },
  { term: "Remote control", plain: "Control your own miner (on/off, restart, pool) from another device. Store apps can do this." },
  { term: "Hosted mining", plain: "Someone runs the hardware for you; you track rewards. Custodial risk; cheap electricity can help." },
  { term: "Scam / malware", plain: "Miners are a top malware disguise. Use official sources, verify checksums, never sideload random apps, never share seeds." },
  { term: "Not investment advice", plain: "Mining rewards are not guaranteed income; coin price + difficulty change. Do your own research; not investment advice." },
];

export const HONESTY = [
  "No invented data; unknowns hidden; estimates labeled.",
  "Mining is not income; electricity, heat, wear can exceed rewards.",
  "On-device phone mining is not profitable and not store-shippable.",
  "Not investment advice; no guaranteed earnings.",
  "Real mining vs simulated rewards are different; simulated is not mining.",
  "Not every device can mine; capable hardware does the work.",
];

export const SAFETY = [
  "Write your seed phrase on paper only. Never photograph it, type it into a website, or share it, including with us.",
  "Only download mining software from the official source and check its checksum. OneMining does this for you.",
  "Ignore “free mining” apps, phone miners and anyone promising returns. They're the most common crypto scams.",
  "Send yourself a tiny test amount before relying on a new wallet address.",
  "Keep your computer cool: start at 50% CPU and stop if it gets hot or noisy.",
  "For larger amounts, use a hardware wallet with your Monero wallet app.",
]

export const STEPS = [
  "Learn basics (this page).",
  "Decide: remote-control own hardware vs hosted vs (non-store) on-device.",
  "Set up self-custody wallet on a verified app; back up seed on paper.",
  "Use capable hardware (desktop/ASIC); check honest profitability incl. electricity.",
  "Download verified official miner; configure pool + wallet address + worker.",
  "Start mining; watch the dashboard; verify shares; stop safely.",
];
