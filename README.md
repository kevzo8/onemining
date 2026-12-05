# OneMining

**Mine Monero on your own computer, and watch every hash from your phone.**

OneMining is a free, open-source helper for home crypto mining. It installs the official
[XMRig](https://github.com/xmrig/xmrig) miner for you, sends what you mine straight to **your own
wallet**, and gives you a live dashboard to see and control every computer you mine on.

> ⚠️ **Be realistic:** a normal laptop earns a few US cents a day, often **less than the
> electricity it uses**. OneMining shows you the real numbers, including losses. It is a learning
> tool, not a way to get rich, and nothing here is investment advice.

---

## How it works

```
 Your computer                           OneMining                    Your phone or browser
┌────────────────────┐   live stats    ┌──────────────┐   live    ┌──────────────────────┐
│ OneMining agent    │ ──────────────▶ │  Dashboard   │ ────────▶ │ Hashrate, shares,    │
│   └─ runs XMRig    │ ◀────────────── │  (Convex)    │ ◀──────── │ Stop / Start buttons │
└─────────┬──────────┘   stop / start  └──────────────┘  commands └──────────────────────┘
          │ mining work
          ▼
   Mining pool (SupportXMR) ──── pays Monero (XMR) ────▶ your own wallet
```

1. **The agent** is one small file you run on your computer. It downloads the official XMRig,
   checks its SHA-256 fingerprint against the published list, and starts mining.
2. **The pool** (SupportXMR by default, or MoneroOcean in one tap) groups miners together and pays
   out to **your wallet address**. Your coins never pass through OneMining. Which pool to pick, and
   why MoneroOcean pays small computers much sooner: [docs/POOLS.md](docs/POOLS.md).
3. **The dashboard** shows what each computer is doing, live, and lets you stop, start or restart
   them from anywhere.

## Start mining (about 10 minutes)

The website has an illustrated, step-by-step guide for Windows, macOS and Linux at
**`/start-mining`**. In short:

1. **Get a Monero wallet**, for example [Cake Wallet](https://cakewallet.com) or the
   [official GUI wallet](https://www.getmonero.org/downloads/). Copy your receive address (it starts
   with `4` or `8`). Keep your seed phrase on paper. OneMining never asks for it.
2. **Open the dashboard** and press **Create my dashboard**. Paste your address and press
   **Add a rig** to get a pairing code such as `K7P2-9QXM`.
3. **Install [Node.js](https://nodejs.org)** (the LTS version), if you don't have it.
4. **Download `onemining-agent.mjs`** from the guide, open a terminal in your Downloads folder and
   link your computer:
   ```bash
   node onemining-agent.mjs pair K7P2-9QXM
   ```
5. **Start mining:**
   ```bash
   node onemining-agent.mjs start
   ```
   Within about a minute your computer shows up on the dashboard as **Mining**.

### Agent commands

| Command | What it does |
| --- | --- |
| `pair CODE [--name "My PC"]` | Link this computer to your dashboard |
| `start` | Install XMRig if needed, mine, and report to the dashboard |
| `install` | Only download and verify XMRig |
| `status` | Show the link and miner info |
| `unpair` | Unlink this computer |

### Windows: antivirus warning

Windows Defender removes almost every crypto miner, **including the genuine XMRig**, because
malware often hides miners. If it blocks the miner, the agent stops and explains what to do.
To allow it, add **one folder** as an exclusion in *Windows Security → Virus & threat protection →
Manage settings → Exclusions*:

```
C:\Users\<you>\.onemining\xmrig
```

OneMining never changes your antivirus settings for you.

## Safety and privacy

- **Your keys stay yours.** OneMining only ever sees your public receive address. It never asks
  for seed phrases or private keys.
- **Only the official miner.** XMRig is downloaded from its GitHub releases and used only if its
  SHA-256 matches the published checksums.
- **No email or password.** Your dashboard is opened with an *account key* stored in your browser.
  The server only keeps a fingerprint (hash) of it. Treat the key like a password: anyone who has
  it can control your rigs, and a lost key can't be recovered.
- **Each computer gets its own token**, which you can revoke by removing the computer from the
  dashboard.
- **Honest numbers.** Earnings come from today's Monero difficulty and price and from the pool's own
  records. Estimates are labelled as estimates.

---

## For developers

### What's inside

```
apps/
  web/      Next.js website: home page, guide, dashboard, calculator, Learn
  agent/    The desktop agent (Node.js) that installs and runs XMRig
convex/     Backend: database schema, functions, scheduled cleanup, tests
packages/   Shared logic: profit maths, data-access contracts, mining engine
```

**Stack:** Next.js 16 · React 19 · TypeScript · [Convex](https://convex.dev) (database, live
queries, cron jobs) · Vitest.

### Run it locally

You need **Node.js 20 or newer** and a free Convex account.

```bash
npm install
npm run convex          # first run: log in and create a dev deployment, then leave it running
```

Put the deployment URL that Convex prints into `apps/web/.env.local`:

```
NEXT_PUBLIC_CONVEX_URL=https://<your-deployment>.convex.cloud
```

Then, in a second terminal:

```bash
npm run dev             # website at http://localhost:3000
```

To run the agent from source against your own backend:

```bash
ONEMINING_CONVEX_URL=https://<your-deployment>.convex.cloud npm run agent -- pair CODE
ONEMINING_CONVEX_URL=https://<your-deployment>.convex.cloud npm run agent -- start
```

On Windows PowerShell, set the variable first with
`$env:ONEMINING_CONVEX_URL = "https://<your-deployment>.convex.cloud"`.

### Useful scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the website |
| `npm run convex` | Run the Convex dev backend (pushes changes as you save) |
| `npm run agent -- <command>` | Run the agent from source |
| `npm run build:agent` | Bundle the agent into one file at `apps/web/public/download/` |
| `npm test` | Run the package tests |
| `npx vitest run` | Run the backend (Convex) tests |
| `npm run typecheck` | Type-check every package |

### Data sources

- **Monero network** (difficulty, block reward, height): SupportXMR's public API
- **XMR price:** CoinGecko
- **Pool balance, payout threshold and payments:** SupportXMR or MoneroOcean (whichever you picked),
  looked up by your public address

## Project status

Working today: pairing computers, live stats, remote stop/start/restart, settings, pool balances,
the profit calculator and the guide. Still to do:

- A double-click installer, so Node.js isn't needed
- Starting the miner automatically when the computer turns on
- A production deployment (the code currently points at a development backend)

Contributions and bug reports are welcome. Please open an issue.
