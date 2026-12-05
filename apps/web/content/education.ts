export type Term = { term: string; plain: string; link?: { href: string; label: string } };

// Shown A to Z on /learn. Every buzzword used on the landing page has an entry here.
export const GLOSSARY: Term[] = [
  // Crypto basics
  { term: "Cryptocurrency", plain: "Digital money that no bank or government runs. Payments are checked by a network of computers instead. Monero (XMR) and Bitcoin (BTC) are cryptocurrencies." },
  { term: "Blockchain", plain: "A public record book of every payment, copied on thousands of computers so nobody can secretly change it. New pages (blocks) are added every few minutes." },
  { term: "Block", plain: "One page of the blockchain: a batch of recent payments, sealed by a miner. Monero adds a block about every 2 minutes, 720 a day." },
  { term: "Coin vs token", plain: "A coin has its own blockchain (Monero, Bitcoin). A token is built on top of someone else's blockchain. Only coins with proof-of-work can be mined." },
  { term: "Altcoin", plain: "Any cryptocurrency other than Bitcoin. Monero is one of the oldest and best-known altcoins." },
  { term: "Bitcoin (BTC)", plain: "The first and biggest cryptocurrency. It is mined by specialised ASIC machines, so a laptop or PC would earn practically nothing mining it." },
  { term: "Monero (XMR)", plain: "A private-by-default cryptocurrency, running since 2014, whose mining is designed for ordinary computer processors. It's the coin OneMining mines.", link: { href: "/map#why-monero", label: "Why Monero" } },
  { term: "Privacy coin", plain: "A cryptocurrency that hides who paid whom and how much. Monero does this for every payment, by default, like cash." },
  { term: "Decentralized", plain: "Run by many independent people and computers instead of one company. No single party can freeze, block or reverse payments." },
  { term: "Open source", plain: "Software whose code anyone can read and check. Monero, XMRig and the OneMining agent are all open source." },
  { term: "Exchange", plain: "A service where you can swap crypto for dollars or other coins. You don't need one to mine: rewards go straight to your own wallet." },
  { term: "Web3", plain: "A catch-all name for apps built on blockchains. Mining Monero needs no Web3 app, token or connected wallet: just a wallet address." },
  { term: "DeFi", plain: "Decentralized finance: lending and trading apps that run on blockchains. Unrelated to mining, and often risky." },
  { term: "HODL", plain: "Crypto slang for holding your coins instead of selling, from a famous misspelling of “hold”." },
  { term: "Halving", plain: "When a coin's block reward is cut in half on a schedule. Bitcoin halves about every 4 years. Monero's halvings are over: it now pays a fixed reward forever (tail emission)." },

  // How mining works
  { term: "Mining", plain: "Using computing power to seal new blocks on a blockchain and earn newly created coins for it. It's how proof-of-work coins stay secure." },
  { term: "Proof-of-work (PoW)", plain: "The rule that miners must do real computing work (solve a puzzle) to add a block. It makes cheating expensive. Monero and Bitcoin both use it." },
  { term: "Proof-of-stake (PoS)", plain: "An alternative to mining where people lock up coins (stake) instead of doing work. Ethereum switched to it, so it can't be mined any more. Monero uses proof-of-work." },
  { term: "Staking", plain: "Locking coins in a proof-of-stake network to earn rewards. Different from mining: it needs coins up front, not a computer." },
  { term: "Hash", plain: "One guess at the mining puzzle: your computer scrambles block data into a fixed-length code and checks if it's good enough." },
  { term: "Hashrate", plain: "How many hashes (guesses) per second your computer makes. A laptop does about 2,000 to 3,000 H/s on Monero. Units: H/s, kH/s (thousand), MH/s (million), GH/s (billion)." },
  { term: "Network hashrate", plain: "The hashrate of everyone mining a coin combined. Your share of the rewards is roughly your hashrate divided by the network's." },
  { term: "Difficulty", plain: "How hard the puzzle is right now. The network adjusts it so blocks keep arriving on time, so more miners means each one earns less." },
  { term: "Nonce", plain: "The number a miner changes on every guess, looking for a hash that beats the difficulty." },
  { term: "Block reward", plain: "The new coins (plus payment fees) paid for sealing a block. On Monero it's about 0.6 XMR per block." },
  { term: "Tail emission", plain: "Monero's never-ending block reward: since 2022 every block pays at least 0.6 XMR, so mining will always pay something." },
  { term: "Block time", plain: "The average time between blocks: about 2 minutes on Monero, about 10 on Bitcoin." },
  { term: "Algorithm", plain: "The exact puzzle a coin uses. Monero uses RandomX, Bitcoin uses SHA-256. Your miner must use the coin's algorithm." },
  { term: "RandomX", plain: "Monero's mining algorithm, designed to run best on ordinary computer processors (CPUs) and resist specialised machines.", link: { href: "/map#why-monero", label: "Why it matters" } },
  { term: "CPU mining", plain: "Mining with the main processor every computer has. It only makes sense for CPU-friendly coins like Monero." },
  { term: "GPU mining", plain: "Mining with a graphics card. Used for some coins; not needed for Monero." },
  { term: "ASIC", plain: "A machine built to do one mining algorithm and nothing else. Very fast and efficient, but expensive, loud and hot. Bitcoin is mined with ASICs." },
  { term: "Mining rig", plain: "Any computer or machine set up to mine. In OneMining, every linked computer is called a rig, even an ordinary laptop." },
  { term: "Cloud mining", plain: "Paying a company to “mine for you”. Most offers online are scams or lose money. OneMining never sells it." },
  { term: "Hosted mining", plain: "Your own mining machine kept and run in someone else's data centre with cheap power. Common for ASICs; you rely on the host to run it honestly." },

  // Pools and payouts
  { term: "Mining pool", plain: "Thousands of miners team up and split the rewards by work done, so you earn small steady amounts instead of almost never winning a block alone.", link: { href: "/pools", label: "Compare pools" } },
  { term: "Share", plain: "Proof of work you send to the pool: a guess that was good enough to count. The pool splits rewards by how many shares each miner sends." },
  { term: "Accepted / rejected shares", plain: "Accepted shares count toward your earnings. Rejected (or stale) ones arrived late or were wrong and don't. Near 100% accepted is normal." },
  { term: "Pool fee", plain: "The small cut a pool keeps from rewards: about 0.6% on SupportXMR, 0% on MoneroOcean." },
  { term: "PPLNS", plain: "Pay Per Last N Shares: a payout method that pays for your recent shares each time the pool finds a block. Income goes up and down with the pool's luck." },
  { term: "Payout threshold", plain: "How much your pool balance must reach before the pool sends it to your wallet. You set it on the pool's website.", link: { href: "/pools", label: "See your wait" } },
  { term: "Pending balance", plain: "Coins you've earned at the pool that haven't been paid to your wallet yet." },
  { term: "Maturity (confirmations)", plain: "How many blocks a pool waits before counting a reward, in case the block gets replaced. On Monero pools that's 30 to 60 blocks, one to two hours." },
  { term: "Network fee", plain: "The small fee paid to send any Monero payment. Some pools take it from small payouts." },
  { term: "SupportXMR", plain: "A large, long-running Monero pool and OneMining's default. 0.6% fee, pays from 0.1 XMR.", link: { href: "/pools", label: "Compare" } },
  { term: "MoneroOcean", plain: "A Monero pool with a 0% fee and payouts from 0.003 XMR, so small computers get paid sooner. One tap to switch in your dashboard.", link: { href: "/pools", label: "Compare" } },
  { term: "Stratum", plain: "The language miners use to talk to pools: the pool sends jobs, the miner sends back shares." },
  { term: "Worker", plain: "The name a pool shows for each computer mining to the same address. OneMining uses your rig's name." },

  // Wallets and safety
  { term: "Crypto wallet", plain: "An app that holds your coins and gives you an address to receive them. Cake Wallet, Feather and the official Monero GUI are free and safe choices." },
  { term: "Self-custody wallet", plain: "A wallet where only you hold the keys. Not your keys, not your coins. OneMining pays to yours and never asks for your keys." },
  { term: "Custodial vs non-custodial", plain: "Custodial: a company (like an exchange) holds your coins for you. Non-custodial: you do. Mining to a non-custodial wallet is safest." },
  { term: "Wallet address", plain: "The public code people send coins to. A Monero address starts with 4 or 8 and is 95 characters long. Safe to share." },
  { term: "Subaddress", plain: "Extra Monero addresses (starting with 8) that all go to the same wallet. Handy for keeping mining income separate." },
  { term: "Seed phrase", plain: "The 25 words (12 or 24 on other coins) that restore your wallet. Write it on paper only. Never type it into a website, photograph it, or share it, including with us." },
  { term: "Private key", plain: "The secret that lets someone spend your coins. Your seed phrase creates it. Anyone asking for it is trying to steal from you." },
  { term: "Hardware wallet", plain: "A small device that keeps your keys offline. Worth it once you hold larger amounts." },
  { term: "Checksum (SHA-256)", plain: "A fingerprint of a file. OneMining only installs XMRig if its fingerprint matches the one XMRig's developers publish, so you know it's genuine." },
  { term: "Cryptojacking", plain: "Malware that secretly mines on someone else's computer. It's why antivirus tools flag all miners, even genuine ones." },
  { term: "False positive", plain: "When antivirus flags safe software. Genuine XMRig is often flagged; you can exclude its one folder if you trust it." },
  { term: "Airdrop", plain: "Free tokens sent to wallets. Fake airdrops are a common scam: never connect your wallet or enter your seed to claim one." },

  // Your computer and costs
  { term: "XMRig", plain: "The most widely used open-source Monero miner. OneMining downloads the official release and runs it for you." },
  { term: "Agent", plain: "The small OneMining program on your computer. It installs XMRig, starts and stops it, and reports your stats to the dashboard." },
  { term: "CPU threads", plain: "How many parallel workers your processor runs. The CPU limit in your dashboard decides how many of them mine." },
  { term: "Huge pages", plain: "A memory setting that makes RandomX about 20 to 30% faster. Running the agent once as administrator on Windows turns it on." },
  { term: "Thermal throttling", plain: "When a hot processor slows itself down to cool off. Keep vents clear and the CPU limit moderate." },
  { term: "Watts and kWh", plain: "Watts are how much power your computer draws right now. A kWh is 1,000 watts for one hour, what your power bill charges for." },
  { term: "Electricity cost", plain: "What your extra power use costs: watts × 24 ÷ 1000 × your price per kWh, per day. Usually the biggest cost of home mining." },
  { term: "Profitability", plain: "What you earn minus pool fee and electricity. For most home computers it's small or negative. The calculator shows your real number.", link: { href: "/profit", label: "Calculator" } },
  { term: "Break-even", plain: "The electricity price at which mining exactly pays for itself. Below it you make a little; above it you lose a little." },
  { term: "Passive income", plain: "Money that comes in without work. Home mining is technically that, but it's small, and can be less than your power bill. We show the numbers first." },
  { term: "Remote control", plain: "Starting, stopping and changing your rigs from another device. Your OneMining dashboard does this from any phone." },
  { term: "Phone mining", plain: "Mining on a phone. It earns almost nothing, overheats the battery, and app stores ban it. Use your phone to control computers instead." },
  { term: "Not investment advice", plain: "Mining rewards aren't guaranteed. Coin prices and difficulty change every day. Do your own research." },

  // Where to go next
  {
    term: "MinerPicks",
    plain:
      "OneMining's sister site for ASIC miners. A live directory with profitability recalculated from the network every 10 minutes, prices and offers from sellers, hosting rates, side-by-side comparisons and its own mining glossary. Useful once you're curious about machines beyond your own computer.",
    link: { href: "https://minerpicks.com", label: "Visit MinerPicks" },
  },
  {
    term: "OneMiners",
    plain:
      "OneMining's hosting partner, for when you outgrow a laptop. OneMiners sells ASIC miners and runs hosted sites in Nigeria, Norway, Georgia, Houston, West Texas, Dubai and Ethiopia, with published rates from 3.6¢/kWh. Hosted miners carry a 7-year warranty; shipped miners carry 12 months. A one-stop option for buying a machine and putting it to work without building your own site.",
    link: { href: "https://oneminers.com/", label: "Visit OneMiners" },
  },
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
