# Pools and payouts: SupportXMR vs MoneroOcean

OneMining can point your computers at either of these two Monero pools with one tap, in the
dashboard under **Payout and mining settings**. This page explains the difference and how to choose.

The live version, with today's numbers and a payout-wait calculator, is the **/pools** page of the
website.

> Figures were checked in December 2026 against each pool's own API (`/config`, `/pool/stats`) and
> help pages. Pools can change their rules; the website reads them live.

## What a pool decides for you

Your computer earns the same amount of Monero at either pool. The pool only decides:

1. **The fee**: what it keeps from your earnings.
2. **The payout amount (threshold)**: how much you must earn before it sends coins to your wallet.

The pool, not OneMining, holds your balance until then, under your wallet address. OneMining never
holds coins.

## Side by side

| | SupportXMR | MoneroOcean |
|---|---|---|
| Pool fee | 0.6% | 0% |
| Lowest payout you can set | 0.1 XMR | 0.003 XMR |
| Payout if you never change it | 0.3 XMR | 0.3 XMR |
| Network fee on each payout | Not published | Up to 0.0004 XMR (13% of a 0.003 payout); zero from 4 XMR |
| Blocks before rewards count | 60 (about 2 hours) | 30 (about 1 hour) |
| Pool size (December 2026) | About 1.5 GH/s, about a quarter of all Monero mining | About 0.26 GH/s |
| What it mines | Monero only | Switches between algorithms, always pays XMR (OneMining pins Monero) |
| Server OneMining uses | `pool.supportxmr.com:443` (TLS) | `gulf.moneroocean.stream:443` (TLS) |

## Pros and cons

### SupportXMR

**Pros**
- One of the largest Monero pools, so it finds blocks often and your balance grows smoothly.
- Mines Monero only: what you see is what you mine.
- Simple website: enter your address to see your balance and payments.
- Also merge-mines Tari: you can add a Tari address on its site for a small extra coin.

**Cons**
- Lowest payout is 0.1 XMR, which takes a typical laptop (about 3 kH/s) more than a year (about 15 months at December 2026 difficulty).
- 0.6% fee on everything you earn.
- Its size is a downside for Monero itself: about a quarter of all mining power in one pool.
- Its site doesn't say whether a network fee comes out of payouts.

### MoneroOcean

**Pros**
- Lowest payout is 0.003 XMR: a typical laptop gets its first payout in about two weeks.
- 0% pool fee.
- A smaller pool, which is healthier for Monero's decentralisation.
- Pays in XMR, whatever it mines.

**Cons**
- Small payouts pay the network fee: 0.0004 XMR at the 0.003 minimum (13%). The fee shrinks as the
  payout grows and is zero from 4 XMR.
- The default payout is 0.3 XMR; you must lower it yourself on its website.
- It can switch miners to other coins' algorithms. OneMining's agent sets `"algo": "rx/0"` so it
  always mines Monero and your hashrate stays comparable.
- Being smaller, it finds blocks less often, so your balance grows in bigger, less regular steps.

## Which should I use?

- **One ordinary computer, want to see coins soon:** MoneroOcean, with the payout set to 0.01 XMR or
  more so the network fee stays small (about 6 weeks at 3 kH/s).
- **Several fast computers, or plain Monero-only mining:** SupportXMR.

Neither choice makes your computer earn more. Only a faster CPU, or more computers, does that.

## How to switch

1. Open the dashboard, go to **Payout and mining settings**, tap the pool and press **Save**.
   Linked computers switch within about 10 seconds; nothing needs reinstalling.
2. Set your payout amount on the pool's own website:
   - **SupportXMR:** enter your address on supportxmr.com, click the settings icon between
     "XMR Pending" and "XMR Paid", and set the payment threshold.
   - **MoneroOcean:** enter your address on moneroocean.stream, open its wallet settings and set the
     payout threshold (lowest 0.003 XMR).

If a rig still runs an old agent (one from before `rx/0` was pinned), its dashboard card says so and
links to the update steps on the guide page (`/start-mining#update`).

Each pool keeps its own balance for your address. Coins pending at one pool stay there until that
balance reaches that pool's payout amount, so it's best to pick one and stay with it.

## How it works in the code

- `apps/web/lib/pools.ts`: the two presets (server address, API, payout rules, pros and cons). Add a
  pool here to offer it in one tap.
- `apps/web/app/api/pool/route.ts`: reads the selected pool's live balance, your payout threshold
  and its rules. Both pools run nodejs-pool, so one set of calls serves both.
- `apps/web/app/pools/page.tsx`: the public comparison page, refreshed every 10 minutes.
- `apps/agent/onemining-agent.mjs`: writes the pool into XMRig's config, with `algo: "rx/0"` and TLS
  on port 443.

Sources: the pools' APIs (`https://www.supportxmr.com/api/config`, `https://api.moneroocean.stream/config`
and each `/pool/stats`), MoneroOcean's help page, and SupportXMR's FAQ page.
