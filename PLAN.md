# OneMining — Unified Mining App Plan

**Status:** draft for review · **Date:** 2 December 2026 · **Working name:** `onemining` · **Landing (proposed): `onemining.app`** · **Evidence:** see `REPORT.md`

> **OneMining is a SEPARATE consumer crypto-mining app** spanning **web, desktop (Windows/macOS/Linux), Android, iOS**, plus mobile web — one shared app, one shared backend, one shared design system. It is **distinct from MinerPicks** (separate repo, Next.js + Convex; **was NowMining, now renamed MinerPicks**), which stays the **marketing / listing app** (ASIC directory, profitability, seller/offer listing, hosting comparison, market data; `minerpicks.com`). **MinerPicks → refers/links → OneMining**; shared code/data optional, **not one app**. Built also on the OneMiners/CircleHash ecosystem. **Brand name/domain + contract boundary still to confirm. Nothing here is investment advice; nothing has been built, downloaded, or purchased for this plan.**

---

## 1. Vision

**One app to understand, run, and manage crypto mining.** Find hardware, see honest profitability, pick pools, run/monitor mining software on your own machines, manage hosted miners, track earnings, keep self-custody wallets — same experience on every platform.

- **One core, many shells.** Shared profitability engine, shared data, shared UI patterns, per-platform thin shells.
- **Honest by construction.** No invented data; unknowns hidden; estimates labeled; attribution; no investment advice; **no profitability claims for on-device/phone mining**; no "+115%" without methodology.
- **Safe by construction.** No seed-phrase capture, no unofficial miner binaries, no silent privilege escalation, no scraping, no secrets in logs, self-custody first, optional verified integrations.
- **Unified, not reinvented.** Reuse MinerPicks' proven data layer and features; reuse OneMiners/CircleHash app patterns; don't copy competitors' content.

## 2. Users

- **Home miner:** owns a PC/laptop/rig; wants CPU/GPU mining on own hardware with a trustworthy UI; wants profitability before buying hardware. (Honest note: home mining is usually **not profitable** — `REPORT.md` §5; electricity default $0.07/kWh; XMRig test ≈2.4 kH/s, cents/day.)
- **ASIC owner:** owns ASICs; wants pool config, monitoring, remote control, power management, earnings tracking. (Remote control relevant; mobile monitoring; **no on-device mining on phones**.)
- **Hosted-mining customer:** bought/rents hosted ASICs (e.g. OneMiners/CircleHash); wants dashboard, workers, AI pool switching, wallet, orders, payouts. (Existing CircleHash patterns; integrate officially if a contract exists.)
- **Buyer/researcher:** compares miners, costs, offers, hosting, coins; no mining at all. (MinerPicks today.)
- **Seller/vendor:** lists miners/offers; manages portal. (MinerPicks seller portal; boss's seller model.)
- **Operator/hosting provider:** hosts machines; multi-tenant. (CircleHash white-label; likely **out of scope v1**; architecture shouldn't preclude.)

## 3. What "unified mining app" means here (scope decision)

**Two separate products.** **MinerPicks** (marketing/listing; Convex web; stays) + **OneMining** (this app; separate repo + landing; multi-platform). **Not** one app. *(Corrects my earlier "two layers, one product" draft.)*

Inside **OneMining**, two capabilities, one product:

- **(A) Consumer account + light profitability view.** Own hardware + hosted-mining **dashboard**, earnings, CSV export, wallet-view (external address only), KYC hooks for hosted payouts; **profitability/coin data sourced from MinerPicks + external feeds or cached**; **full hardware marketing/listing stays in MinerPicks**, not duplicated. **Runs everywhere.**
- **(B) Unified mining client** *(new; desktop-first)*: one app that **orchestrates real mining on your own hardware** — downloads/verifies official miner software, configures CPU/GPU, pools, wallet address, workers; auto-switching; monitors via miners' HTTP APIs; applies electricity-cost-aware scheduling; reports to (A). **Desktop mines.** **On-device mining on mobile + control:** **store-compliant app = remote monitor/control; on-device mobile mining only in a SEPARATE non-store Android variant** (not Play/App-Store; not profitable; safe kit) — see your chosen (a) + on-device section. 

**"Make your own device like a miner app"** — readings (§14 Q4b): **(a)** turn own device into miner **on-device**; **(b)** remote-control own mining hardware; **(c)** build/own your own mining hardware; **(d)** white-label/custom miner app. 

**YOUR CHOICE: (a) on-device mining + (b) control.** *"Any device can be mining" + mobile mining + also control the mining; desktop mines too.* **Recorded.** But the hard facts below don't change because of preference: 

**Can we do ALL of (a)(b)(c)(d)? Not in one app / not equally; your combo (a)+(b) still hits walls.** **Honestly:** 
- **(a) on-device mining:** **desktop = yes** (realistic; verified XMRig etc.); **Android mobile = technically yes BUT NOT on Play** → **separate non-store Android variant**; **iOS = no** (can't ship; no background; Apple rejects); **web = WASM CPU with consent, not profitable**; **NOT profitable on phones**; big effort (**port miner; NDK; no official verified Android XMRig binary guaranteed; XMRig GPL-3.0; AV; safe kit**). 
- **(b) control:** works in **store app** (CircleHash pattern); **store app stays control-only**; on-device-mining Android variant can **also** control; **mobile mining + control aren't contradictory**, just **different listings**. 
- **(c)/(d):** (c) add-on guidance; **hardware not built**; (d) later. 

**One store app cannot ship on-device mining + remote + build + white-label; (a) conflicts with Play/App-Store + profitability.** Architect `@onemining/core` + backend so modules attach. 

**Scope adjustment for your (a)+(b) choice:** **store app = (b) control + non-mining; separate Android non-store on-device variant = (a)+(b); desktop = (a)+(b); iOS = (b) only; honest not-profitable + safe kit; still NOT all in v1.** **My sequencing stays: build store app + desktop first; scaffold on-device Android variant after; don't block.** 

**Three separate questions — keep them apart** *(sharpens an external review)*: **(1) technically possible?** a phone can compute hashes; **(2) store-allowed?** **Google Play prohibits apps that mine cryptocurrency on-device** (permits apps that **remotely manage** mining); **Apple has a similar restriction** *(verify current guidelines)*; **(3) profitable?** **no** — tiny hashrate vs dedicated hardware, electricity, heat, **battery degradation**, pool **minimum payouts**; home/phone mining isn't income. **Staking / validator apps are NOT mining** — don't conflate (and don't promote random "free staking APK"s; scam/sideload risk). **Real vs simulated rewards:** simulated-earnings apps are easy; they are **not** mining and **not honest** — any demo mode must be clearly labeled and **never presented as earnings**. (CPU note: on-device CPU mining is *technically* possible on Android but not shippable on stores and not profitable.)

### Non-goals (v1)

- **On-device mining (a) requested — with hard constraints, not a v1 store feature.** **Store-compliant app: no on-device mining.** **Google Play prohibits on-device mining apps; Apple rejects; iOS can't mine on-device.** On-device mining ships only as a **separate, clearly-labeled, NON-store Android variant** (sideloaded/enterprise); **not profitable; safe kit; consent.** **Mobile store app = remote monitor/control + account.** Any "phone miner" scam treated as scam risk. *(Non-goal for v1 store app; separate variant per your (a) choice.)*
- **No self-built ASIC firmware.** Integrate official miner software; no firmware reverse engineering. (Existing data policy.)
- **No custom full crypto wallet v1.** Recommend **self-custody** (e.g. **OneKey** per your boss), withdraw to external address. Optional official OneKey integration later. **Never collect/store seed phrases.** Custodial wallet only if legal + security audit + KYC/AML + explicit decision (OneMiners' own app shows the custodial pattern; custodial risk must be disclosed).
- **No scraping** competitors; official APIs/licensed data only. (Existing policy; `07` risks.)
- **No investment advice; no guaranteed earnings.**
- **No seller payments handling v1** unless boss decides; start with directory + leads. (Boss seller model in Open Questions.)

### On-device mining — YOU CHOSE (a); it's a separate NON-STORE Android variant + desktop; NOT one store app

**Verdict update:** your choice **(a)+(b)** noted. But **not store-shippable, not profitable, user-hostile if mis-sold.** **Honestly buildable technically, with hard walls.** Store app stays clean; on-device mining = **separate explicitly-experimental variant** (not part of unified store app); **desktop mines; iOS no; web WASM optional.** Keep remote-control **(b)** in both. *(Was "excluded v1"; now "requested; separate variant; constraints unchanged." See §3 + Q4/Q4b.)*

- **Technical reality:** **Android:** yes — native **C++/Android NDK** miner (port e.g. **XMRig + RandomX** for ARM; CPU-only coin; GPU no). **iOS:** **no** (can't ship; no background mining; App Store bans). **Web:** technically yes via **WebAssembly** CPU mining (historically Coinhive-style) — **consent + ethics required; not profitable**. **Building a real on-device miner = building a miner, not orchestrating official ones**; effort jumps sharply.
- **Store policy (hard wall):** **Google Play prohibits apps that mine cryptocurrency on-device**; **Apple similarly rejects**. On-device variant **cannot be on Play/App Store** → **separate app ID + version, sideloaded/enterprise, outside store** (recheck current rules); **store-compliant remote-monitoring app stays in stores**. 
- **Economics (honest):** phone hashrate ≪ dedicated hardware; **electricity + heat + throttling + battery wear + pool minimums ⇒ not profitable**; often loses money + damages hardware. **Never frame as "earn money."** (CPU/phone mining isn't income; my XMRig datapoint already shows home CPU mining isn't profitable.)
- **User safety:** explicit **informed consent + opt-in**; **not-profitable warning**; **thermal throttling + temp caps**; **battery guard** (charging-only / Wi-Fi-only / min battery %); **kill switch**; no background draining; clearly labeled; **no cryptojacking**; honest energy cost. 
- **Anti-scam:** official sources; **no hidden fee injection**; transparent upstream donation (e.g. XMRig 1% default, exposed); **no secrets/wallets/seeds logged**; **don't promote random "phone miner" apps / sideloaded APKs** (scam + malware; per boss pack). 
- **Licensing:** **XMRig is GPL-3.0** — bundling a (modified) miner in a distributed app triggers source-offering/license obligations; **not the same as downloading official separately.** *(Not legal advice.)* 
- **Stack change:** keep TypeScript + shared backend core; **add Rust/NDK native module on Android**; Tauri desktop already manages native processes; **no backend change**; iOS unaffected. 
- **Still not:** iOS on-device; GPU; store-listed mining; profit claims.

## 4. Platforms

| Platform | Shell | Mining execution | Notes |
|---|---|---|---|
| **Web** | Next.js (existing MinerPicks; SSR for SEO) | No (informational; optional remote-control of desktop workers) | Same backend. PWA possible. |
| **Desktop Win/macOS/Linux** | **Tauri 2** (small, secure, Rust shell) wrapping shared UI + **native miner process manager** (spawn/monitor local miner binaries); Electron alternative noted | **Yes** (layer B) | Official miner downloads + checksum; per-folder AV guidance; **no silent admin**; GPU vendor notes; huge-pages hint (user-approved elevation only). |
| **Android** | **Expo / React Native** (recommended) or Capacitor wrapping shared web; native where needed | **store app: no on-device mining (Play); separate NON-store on-device Android variant per your (a) choice** | store app monitors/controls; push; biometric; offline; store-policy. **on-device variant = separate build, not Play, not profitable, safe kit.** |
| **iOS** | same shared mobile code | **No on-device mining** (Apple rejects; can't ship; can't background) | store app = control; KYC/withdrawal; App Store compliance. |
| **Mobile web** | responsive web | No | Fallback. |

**Recommendation (to confirm):** TypeScript monorepo; shared `@onemining/core`; **web first**, then **desktop (Tauri)**, then **mobile (Expo RN)**; one backend. Alternatives flagged, not decided.

### Tech-stack comparison (my view; not a lock)

| Layer | **My pick** | Why · alternative |
|---|---|---|
| Language | **TypeScript everywhere** + shared package | Reuse MinerPicks; one type system; profitability math in one place. |
| Web | **Next.js 16 + React 19 + Tailwind 4** (existing) | Already built; SSR for SEO; reuse components. |
| Backend | **My pick: Convex** v1 *(not strictly better than Postgres; see backend deep-dive)* | Realtime, TS, no ops, auth, crons. **NOT on Free** (hard caps); **Starter PAYG / Professional**. **Postgres/Supabase/Neon runner-up** for raw SQL + RLS + self-host + no per-call metering. **MinerPicks is separate Convex; don't share one DB v1.** |
| Desktop | **Tauri 2** (Rust shell + shared web UI) + local miner process manager | Small, secure; spawn/verify official miner **sidecars**; no silent admin. **Electron** simpler Node reuse; bigger; less secure. |
| Mobile | **Expo React Native** (Android + iOS, shared) | store app no on-device mining; **on-device Android variant adds Rust/NDK mining engine; iOS no.** native polish + store safety. **Capacitor** (wrap shared web) = fastest parity but **Apple 4.2 "webview-only" risk** + on-device variant needs native. |
| Mining engine | **desktop/store app: orchestrate verified official external miners** (XMRig first; GPU later) via HTTP APIs + verified downloads; **on-device Android variant (your (a)): add Rust/C++ NDK mining engine** | store app not building a miner; **on-device variant needs a ported engine (not official-verified guaranteed; GPL; not store);** Rust core for process/security. |
| UI sharing | shared **design tokens + core logic + API client**; separate web/RN components; Tauri shares web UI | Can't fully share one component lib across Next + RN; don't pretend. |
| **Rejected** | React Native + **Native C++/NDK** + **Spring Boot + PostgreSQL** *as one blanket stack* (e.g. ChatGPT suggestion) | NDK mining engine needed **only** for the on-device Android variant, not everywhere; no need to add Spring Boot if Convex/Postgres suffices; not a store-app requirement; overkill. |

### Backend deep-dive: is Postgres really better for OneMining, or is Convex good too? (verified current 2026 docs + your local repo; not a lock)

**Short answer:** **Postgres is not automatically "better."** **Supabase = a platform on Postgres**; **Convex = a reactive document-relational DB + backend.** They solve different things. **Convex is good as well**; for *this* app I'd pick **Convex** v1, with **Postgres (Supabase Pro / Neon / self-host)** as the honest runner-up. **"Best" = match to OneMining's real requirements + your team, not brand.** 

**"Does Supabase die after some months?"** *(your instinct has a grain of truth; precise version)* Official current docs: **Free projects pause after ~7 days inactivity** (warning email; activity/paid/resume prevents; **no data loss; restore ~1 year; no backups on Free; quota restriction + no overage on Free; paid never paused + no idle pause**). **Not** "deleted after months" *officially*; **1 year + backup download**; **conflicting third-party sources claim 90-day paused retention→deleted**; **keep own backups; production not on Free.** **Convex Free similarly has hard caps + no data loss; Convex never deletes committed data; Convex Starter PAYG removes caps.** **Free Supabase pauses too — not safer.** Full accurate table + alternatives in `REPORT.md`. 

**What OneMining actually needs to store (so "best" can be judged):** 
- **accounts/auth/MFA/roles;** user preferences; **wallet-external addresses (not keys);** **no seeds**; 
- **rigs/workers + mining sessions + pools** (config; **no pool secrets in logs**); 
- **worker telemetry** (hashrate, shares accepted/rejected, temps, fans, power, uptime, events) — **high-frequency + retention**; 
- **remote-control command queue + audit** (power/restart/pool/kill-switch); **realtime dashboards**; 
- **earnings estimates + realized payouts + own network snapshots + profitability inputs**; 
- **profitability/catalog source:** **MinerPicks + external (BackPoW/CoinGecko/mempool) or cached**; **not duplicating MinerPicks marketing DB**; 
- **hosted-mining sync** (CircleHash API if contract); **orders?** no — MinerPicks; 
- **KYC status** (hosted payouts; not raw PII duplication); **audit logs**; **append-only safe writes; least privilege**; 
- **multi-platform offline cache**; **export CSV**. 

**Convex pro/con for OneMining:** pro realtime + TS + no-ops + auth + crons + audit; con **no SQL/RLS-Postgres**, **metered function calls + DB-I/O** (high-frequency telemetry + realtime can be costly → **batch/throttle + retention**), source-available FSL, not raw Postgres. **Postgres/Supabase pro/con for OneMining:** pro **SQL + relational integrity + RLS + self-host + portability + `pg_dump` + time-series (Timescale)** + no per-call metering + no per-dev seat; con **more ops** (migrations/RLS/pooling/realtime) + **Free pause + no backups + restriction** + **Supabase per-org+project billing** + **not reactive-TS out of the box**. 

**Other alternatives** *(names verified; check current pricing/limits; not blanket "free forever")*: **Neon** (serverless PG + scale-to-zero + branching + 100 free projects + no Supabase-style pause; no realtime; own auth new) · **Supabase** (above) · **PlanetScale** (MySQL/Vitess; no free since 2024) · **AWS Aurora Serverless v2/RDS** · **Railway/Render/Aiven** · **Appwrite** (OSS all-in-one; **free pauses 1wk**; not raw PG) · **Nhost** (PG+Hasura; free pauses) · **Firebase** (NoSQL; no SQL; not self-host; pay-as-you-go) · **Cloudflare D1** (SQLite+Workers) · **Turso** (libSQL edge) · **PocketBase** (single Go binary SQLite MIT self-host; pre-1.0; low realtime; no SaaS pause; you run ops) · **self-host PG/Supabase** · **Fauna**. **Your earlier exercise** found `07` "Supabase **or** Convex", CircleHash Next+Supabase (unconfirmed), MinerPicks chose Convex; **no full saved verdict**; my prior "Supabase for OneMining" recommendation is **superseded by this analysis.** 

**Coverage checklist — make sure we're covering all bases BEFORE deciding backend** *(everything maps to BOTH options; gaps = still-open, not backend defects)*:
- [ ] **Confirm OneMining v1 phrase** (a/b/c/d §3) + **what OneMining stores vs reuses from MinerPicks** + **separate DB or read-through API**. 
- [ ] **Realtime telemetry needs + rate + retention + batching** (decisive for metered-Convex vs PG+Realtime). 
- [ ] **Remote-control safety + audit + kill switch** + ordering + idempotency. 
- [ ] **Auth/MFA + multi-tenant + RLS/least privilege + KYC** + **no keys/seeds** + wallet-external-only + payouts. 
- [ ] **Data provenance + no-scrape + no-fabrication + attribution** (MinerPicks policy). 
- [ ] **Profitability correctness** shared core; no per-platform drift. 
- [ ] **Multi-platform + offline + mobile store policies + no on-device mining**. 
- [ ] **Compliance + self-host/portability + data residency + backups + restore + export**. 
- [ ] **Cost at scale** (Convex per-team metered vs PG compute/egress; **never Free in prod; own backups**). 
- [ ] **Contract + code-reuse boundary + accounts ownership** (MinerPicks already on Convex; **OneMining separate**). 

**My pick (honest):** **Convex** *if speed + reactive TS + no-ops + mining-dashboard/realtime + reuse patterns + willing to pay + OK no raw SQL*; **Supabase Pro / Neon Postgres** *if raw Postgres + RLS + self-host + portability + no metered calls + payouts-grade relational data*; **no auto-delete vendor**; **don't stay Free**; **no single backend is "really best" without the checklist above.** **Decision pending the checklist + confirming phrase (a/b/c/d).** 

### Backend portability — can we swap Convex → Postgres/Supabase later? (honest)

**Short answer: not drop-in / not "easily" by default — but it's controllable.** My pick **Convex v1** has **DX + realtime + TS** advantages **but vendor lock-in**; **Postgres/Supabase** has **portability + raw SQL + RLS + self-host**. **Swap ease depends on how much you isolate backend code.** 

**Why it's NOT trivial if you don't plan:** Convex apps call **Convex TS functions** (`query/mutation/action`), **reactive `useQuery`**, **Convex Auth**, **Convex schema**, **crons**, **components**; Supabase uses **Postgres SQL + PostgREST + supabase-js + RLS + Supabase Auth + Realtime + Edge Functions + migrations**. **Realtime, auth, schema, functions, file storage, scheduled jobs all differ.** A naive Convex app **won't port with a find-replace.** 

**Why it CAN be swappable (mitigations):**
- **Keep `@onemining/core` pure** (already). 
- **Own data model**; **small `@onemining/db` repository/adapter interface**; **app/UI depends on the interface, not Convex/Supabase directly**; **two adapters** (Convex + Postgres/Supabase). *(scaffolded `packages/db`.)* 
- **Realtime abstracted** (`subscribe(query)→stream`); Convex reactive vs Supabase Realtime vs polling behind adapter. 
- **Auth abstracted** (don't hardcode Convex Auth user type; map to own `User`). 
- **Own migrations/versioning + `pg_dump`-able schema**; **no Convex-only types in app.** 
- **Don't store secrets; least privilege; RLS on Postgres.** 

**Swap cost (honest estimate, not a quote):** **schema → Postgres tables + migrations + RLS**; **functions → Supabase RPC/Edge or own API**; **reactive queries → Realtime/polling**; **auth migration**; **crons → `pg_cron`/Supabase scheduled/own worker**; **data migration + verify counts + no fabrication**; **retest remote-control + audit + telemetry retention + payouts**. **Small app + adapter = days; deep Convex usage without adapter = significant rewrite.** 

**Convex itself:** **no SQL**; **metered calls + DB-I/O**; **source-available FSL**; data **not deleted**; export possible; **not raw Postgres**. **Postgres path:** **Supabase Pro (not Free) / Neon / self-host**; `pg_dump`; RLS; **no auto-delete**; **not SaaS-paused on paid.** 

**My recommendation:** **pick now + stop re-litigating; still build the thin adapter + own schema to reduce swap risk.** Given my earlier analysis I lean **Convex v1**, **Postgres runner-up**, **Neon third**; **not both at once; don't defer forever.** **Not claim "easy."** 

## 5. Feature map

1. **Hardware directory** — 600+ miners (existing 624), specs, algorithms, coins, manufacturers, offers, hosting, coins, rankings, compare, glossary, media (licensed), report-error. *(exists in MinerPicks)*
2. **Profitability** — live network data, model in `REPORT.md` §4; electricity/pool-fee/currency; quantity; break-even; ROI; projections (difficulty growth, halving, uptime, price scenarios — existing gap); own history (existing); **labeled estimate + risk disclaimer**.
3. **Mining engine (desktop)** — miner registry (XMRig CPU/RandomX first; GPU miners via adapters later; NiceHash-style auto-switch later); official download + **SHA-256 verify + provenance + AV guidance**; **never bundle unknown binaries**; pool presets; wallet address; worker naming; start/stop/schedule; threads/GPU tuning hints; **miner HTTP API monitoring**; earnings; local logs; **no secrets in logs**; **no telemetry unless explicit opt-in**.
4. **Pools** — Stratum config; pool fee + payout policy shown; minimum payout; shares/rejected shares; P2Pool/EMCD/etc. notes; auto-switching (labeled, methodology disclosed); no guaranteed yield.

#### Monero + XMRig worked example (your boss's "mine at least Monero"; verified reference for layer B)

*Your verified hands-on evidence is in `REPORT.md` §5 + `onemining` source `Downloads\OneMiners\01-michal-task-checklist.md` §2 and `06-apps-explained.md` §2. Not investment advice; home CPU mining is educational, not profitable.*

**What Monero is.** A **privacy** cryptocurrency: amounts, sender, receiver are **hidden on-chain**. Ticker **XMR**. Proof-of-work = **RandomX**, a CPU-friendly, anti-ASIC algorithm — ordinary CPUs stay competitive; **GPU/ASIC gain little**. 

**Why Monero + XMRig first.** RandomX ⇒ **no dedicated hardware needed**; smallest conceptual model; your research already produced real numbers. It's the cleanest way to learn **hashrate → shares → pool → payout**. (Still **not profitable** — see below.)

**The pieces.**
- **Wallet (self-custody):** create XMR address; **12/24-word vs Monero 25-word seed — keep seed on paper only**; never photo/cloud/chat. **Cake Wallet** (Android, used in your test) / **Feather** (desktop) / **Monero GUI** (Simple mode + **remote node**; full Monero node ~230 GB won't fit; no rescan like pruned BTC). **OneKey XMR support: verify; else Cake/Feather.** Address types start **`4…`** (primary) or **`8…`** (subaddress). Never share private keys. 
- **Miner:** **XMRig** (open-source CPU miner; **your verified 6.27.0**; **GPL-3.0 — check license before bundling**; CLI; `config.json` or flags; **built-in HTTP API**; `xmrig-proxy` for farms; **1% donation default, exposed**; **official GitHub only**; AV false-positive). 
- **Pool:** **Stratum**; your verified **pool.supportxmr.com:443 TLS**; **wallet address = username**; worker name = password/flag; **shares** vs **accepted/rejected**; **pool fee**; **minimum payout**; stats paste address at **supportxmr.com**. **Pool never holds your keys** (tracks shares + pays out). **P2Pool** (decentralized, needs local node) / **MoneroOcean** (auto-switch) alternatives. 
- **RandomX hardware:** ~**2.3 GB RAM** dataset; **huge pages +20–30%** (needs **user-approved elevation once**); MSR tuning (admin); **threads ≤ ~50% to avoid heat**; no GPU. 

**Exact command (your verified pattern):**
```text
xmrig.exe -o pool.supportxmr.com:443 --tls -u YOUR_XMR_ADDRESS -p YOUR_WORKER_NAME --cpu-max-threads-hint=50
```
- `--cpu-max-threads-hint=50` keeps the machine cool; `Ctrl+C` stops; `h` shows hashrate; admin once enables huge pages; `config.json` alternative; full re-run example already in your checklist (§2). 

**Verified result (your machine, 25 Nov 2026; laptop 16 GB, no admin, ~93% RAM used, half threads on purpose):** **~2,400 H/s** (kH/s, not MH/s); **3/3 shares accepted, 0 rejected**; **cents/day at most, below electricity cost**; reaching pool min payout takes long; **educational, not income.** (Phone mining far worse + store-banned; see §3.) 

**Safety (Monero-specific; layer on §7):** **official source getmonero.org + XMRig GitHub; verify SHA-256**; **Defender quarantines genuine miners** — XMRig seen as `HashvaultMiner.A` until one-folder exclusion; **Monero GUI seen as `Trojan:Win32/Suschil!rfn` before hashing** (restore + verify `0b5c…a84d449c` for v0.18.5.4; use remote node); **never silently elevate**; no unofficial binaries; **beware viruses**; **no seed/wallet logging**. 

**Flow (end-to-end + OneMining mapping).**

```text
STEP  WHAT HAPPENS                                                      WHO
─────────────────────────────────────────────────────────────────────────────────────
0     (optional safety) AV reality: official source + SHA-256 verify    you / OneMining
      + one-folder exclusion AFTER verify; no silent admin            
1     create self-custody XMR wallet; SEED ON PAPER; get 4…/8… address   you (wallet app)
2     get XMR address only (public receive; not your secret key)         you
3     download XMRig (official GitHub); verify checksum; exclude folder   OneMining (verified-download flow) / you
4     configure miner: pool url + TLS + address + worker + threads%      OneMining UI → writes config; secrets local, never logged
5     (optional, consented) enable huge pages / MSR tuning               you (elevation once) — NOT silent
6     start miner → connects Stratum to pool (supportxmr.com:443 TLS)    XMRig → pool
7     CPU computes RandomX hashes (~2.3GB dataset; ~2.4kH/s observed)    your hardware
8     miner submits SHARES (measured work vs pool difficulty)            XMRig → pool
9     pool records accepted/rejected shares for your address             pool
10    pool credits you share-of-blocks − pool fee; PAYOUT at min amount   pool → XMR to your address
11    wallet receives XMR; verify balance (private; no one sees amount)   your wallet
12    profit = share-of-reward − pool fee − electricity (kW·h·$/kWh)      ESTIMATE only; not income
13    (OneMining) remote monitor/control via XMRig HTTP API; kill switch  OneMining mobile/desktop → local XMRig
─────────────────────────────────────────────────────────────────────────────────────
OneMining layer mapping:
  wallet = self-custody (OneKey/Cake/Feather; NO seed in app)
  miner  = local verified XMRig process (desktop; NOT phone)
  pool   = Stratum pool (supportxmr.com…; no keys shared)
  app    = directory + profitability + remote monitor/control + kill switch (store app; on-device variant separate)
```
5. **Wallets** — self-custody recommendation; external payout address; **optional OneKey** integration; XMR/BTC/others; **no seed storage**; address validation per chain; network/chain selection warnings. (Existing: users keep settings local; `OneKey` recommended by boss.)
6. **Hosted mining** — CircleHash/OneMiners-style dashboard; workers; remote power/restart/pool/relocate; AI Smart Mining (methodology TBD); orders/Pay Later/Marketplace; **integrate officially if contract/access granted**; otherwise link out. (Custodial risk disclosed.)
7. **Accounts** — auth; MFA; roles; KYC hooks (vendor verification; hosted payouts); **no credential sharing**; contract-boundary clarity for staff.
8. **Seller platform** — existing MinerPicks portal; boss model **6 months free → $100/mo, cancel anytime**; partner link + checker; `rel="sponsored"` consideration; verification; neutral ranking published; stats. *(already largely built; brand/scope open)*
9. **Earnings & tax** — history; CSV export; estimates vs realized; no tax advice.
10. **Assistant** — existing grounded AI + deterministic calculators; cite live data; **no investment advice**; no secret exfiltration; read-only.
11. **Admin/ops** — catalog editing; claims; media; subscriptions; audit logs; sample-data guards; kill switch for mining processes; telemetry view; honest data-quality dashboard. *(partly exists)*

### Observability of mining (you said this is important)

Treat mining as a **realtime, honest, auditable system**; surface everything; hide nothing (matches project rule "when it says it ran, it did + looked at result; reports failures, own included"):

- **Live telemetry:** per-worker **hashrate** (+best/avg), **shares accepted/rejected/stale**, **pool difficulty + payouts**, **uptime**, **status/health**, **CPU/GPU usage + clocks**, **temps + fans + power**, **RAM/disk**, **network**, **errors + last error**, **connection state**; **aggregated totals**. 
- **Profitability overlay:** est **income − pool fee − electricity = profit**; **break-even electricity**; **not-profitable flag**; **not income/not advice**. 
- **History + charts:** hashrate/shares/temps/profit over time; **own snapshots + retention**; export. 
- **Remote-control + audit:** power on/off, restart, pool change, kill-switch events; **who/what/when + idempotency + least privilege + no secrets logged**. 
- **Alerts:** offline, rejected-share spike, temp/power caps, no-shares, low payout, **not-profitable**, **on-device thermal/battery** (separate variant). 
- **Honesty + privacy:** **unknowns hidden; no fake data; no secrets/seeds/keys in logs; no telemetry off-device unless explicit opt-in; source attribution.** 
- **Data freshness:** `updatedAt`; show `source`; label estimate vs realized. 

### Education (especially mobile; beginners who know nothing)

A **non-expert-first** app: OneMining must **teach**, not just show numbers. **Mobile-first education.**

- **In-app glossary + plain-English** + reuse **MinerPicks glossary**; **what mining is; hashrate; shares; pools; block rewards; difficulty; wallets; ASIC vs CPU vs GPU; algorithms (e.g. RandomX); coins.** 
- **Honest profitability upfront:** **not income; electricity + heat + wear; not-profitable; not investment advice; no guarantees; "real vs simulated"; phone mining not profitable + (store policy); any device ≠ profitable.** 
- **On-device vs remote-control vs hosted** explained; **which devices can/can't mine; store policy; iOS no; not-store Android variant**; safe kit (**battery/thermal/kill-switch**). 
- **Wallet safety:** **self-custody; seed phrase on paper only; never share keys/seeds; verify apps; no scams; beware viruses; official miner sources; no hidden fees.** 
- **Step-by-step onboarding + tooltips + warnings + empty states + safe defaults**; **mining observability explained** (what shares/temps/profit mean); **no jargon; links to deeper docs;** honest "not investment advice." 
- **Cannot fake education:** accurate + sourced + no hype. 

## 6. Architecture

```
onemining/                     (new planning dir — this file)
apps/
  web/        Next.js — reuse MinerPicks web (layer A)
  desktop/    Tauri 2 shell + native miner manager (layer B) → talks to shared UI + backend + local miners
  mobile/     Expo React Native (or Capacitor) — layer A + remote control
packages/
  core/       profitability engine (port lib/economics.ts), types, formatting, chain/address validation
  api/        Convex backend client; shared queries
  ui/         shared components/design tokens (existing NowMining dark-lime system + MinerPicks components)
  miner-engine/  (desktop) miner registry, process control, HTTP API polling, verified downloads, config generation
backend/      Convex (reuse existing schema + crons; extend for mining sessions, rigs, pools, alerts, wallets-external, hosted-mining sync)
```

- **Single source of truth for data:** Convex (existing). Shared profitability code; **no per-platform math drift** (existing "one calculation everywhere" strength; competitors' inconsistency weakness).
- **Auth:** Convex Auth (existing); MFA; company accounts; **no shared credentials**.
- **Mining processes stay local on desktop**; app stores only user-approved, non-secret config; pool secrets (if any) encrypted at rest + never logged; **wallet seeds never touch the app**.
- **Offline:** cache read-only data; never queue unsafe writes; mining continues independently of app connectivity.
- **Telemetry:** off by default; explicit opt-in; never collect secrets/wallets/seeds.

## 7. Mining-engine safety rules (non-negotiable)

1. **Official sources only** (e.g. XMRig GitHub releases); **no unofficial "pre-patched" miners**; per your boss, **beware viruses**.
2. **Verify artifact:** SHA-256 vs official signed sums where available; record provenance; keep a pinned version + rollback; quarantine on mismatch.
3. **AV reality:** warn about CoinMiner/PUA false positives; **folder-scoped exclusion only, only after verification; never disable AV globally**; document.
4. **No silent elevation:** huge pages / MSR tuning / driver changes require explicit user consent and explanation; run unprivileged otherwise.
5. **No hidden developer fees;** any upstream miner donation disclosed (e.g. XMRig 1% default; expose setting); no fee injection.
6. **No secrets** in logs/crash reports/telemetry; no sending wallet addresses/pool keys to backend unless explicitly required + disclosed.
7. **Store app: no on-device mining;** on-device mobile mining **only in separate non-store Android variant**; **no background mining; no battery/thermal abuse; honest not-profitable; no scam "phone miner" apps promoted;** safe kit; **no on-device iOS.** 
8. **Safe shutdown;** restore configs; don't leave processes running after user stops; **kill switch**.
9. **Energy honesty:** show estimated kWh/cost vs revenue; default electricity; let user set real rate; warn when profit < cost; environmental note.

## 8. Data strategy & provenance (reuse existing policy)

- **Data sourcing (OneMining is separate; MinerPicks stays marketing):** **reuse MinerPicks data via shared reads/API + external feeds or cache**, keep policy; **own OneMining backend for rigs/telemetry/sessions/earnings**; **not one shared DB v1**. Keep **BackPoW (CC BY 4.0)**, **D-Central (CC BY 4.0)**, **manufacturer datasheets**, **CoinGecko**, **mempool.space**, **Frankfurter**, **AsicProfit (first-party, approved)**, **YouTube**; keep **hourly own snapshots**; keep reject-invalid + keep-previous + deactivate-not-delete; keep **attribution**; **nothing invented; unknowns omitted; `estimated` hidden; sample data dev-only; production real-data-only**.
- Keep **no-scraping** list; resolve **WhatToMine** terms (existing flag); get contracts for any hosted-mining API (**CircleHash/OneMiners** access must be granted; don't share credentials); check **minerstat/Hashrate Index** licenses before use.
- **Media:** licensed/first-party/seller-provided only; `asicprofit-sync` + `miner-media-scout` rules; no YouTube downloads.
- **Existing launch blockers to clear first** (from `stakeholder-report.md` §9 + `project-handoff.md` §10): attribution + `/data-sources`; env isolation + prod Convex + `SAMPLE_DATA` not allowed; WhatToMine; real offers + purge samples; signups/email + unsubscribe + **Resend**; commit/push uncommitted changes; soften "full specs"; deploy + verify; **Convex free-plan usage**; legal pages already partly exist; **rotate/remove demo accounts**.
- **Content policy for marketing copy:** no price promises; "not investment advice"; consistent numbers; **no fabricated stats** (e.g. "AI Boost +115%", uptime, MW, location counts — existing OneMiners site has inconsistencies; don't copy).

## 9. Wallet & custody policy

- **v1: no self-built wallet.** Recommend self-custody; **OneKey** per boss; XMR via Cake/Feather; BTC Core (pruned) for advanced users. Withdraw payouts to **user-provided external address**; validate per chain/network.
- **Never** ask for, store, transmit, or log **seed phrases / private keys**. Never photograph seeds. Paper backup guidance; test restore with small amount; USB-debugging-off guidance; official app-store verification.
- **Custodial paths** (OneMiners in-app wallet; NiceHash; hosted payouts) are **third-party custodial risk**; disclose; **do not hold user funds** unless separate legal + security + KYC/AML + audit program; require MFA; no seed in cloud; consider multisig + own node verification **(not v1)**.
- **KYC/AML:** required for fiat/bank payouts and hosted services (existing OneMiners pattern); choose vendor; don't store more PII than needed; privacy + retention policy.

## 10. Hosted-mining integration

- First **ask Michal** for **official API/contract + scoped access**; confirm what CircleHash exposes (dashboard, workers, AI Smart Mining, wallet, orders, KYC) and **multi-tenancy** + **not your keys** custody + payout verification; **contract boundary** for existing code.
- **Do not reverse-engineer** OneMiners/CircleHash; no scraping; **competitor exploration = benchmark only** (`08` §1 intent).
- If no API: **link out** + read-only status where permitted; don't fake sync.
- CircleHash white-label multi-tenancy implies OneMining must not assume single-brand.

## 11. Security, safety & compliance (crypto-grade)

- **AuthN/Z; MFA; least privilege; scoped tokens; rotation; no secrets in repo/logs/docs; `.env` hygiene; server-only keys.**
- **Store policies:** **store app no on-device mining; on-device Android variant non-store only; no on-device iOS;** no scam "earn crypto" claims; no seed collection; privacy manifests; honest not-profitable + safe-kit; Play prohibits on-device mining apps per your pack.
- **Mining safety:** verified binaries; safe process control; thermal/power notes; energy honesty; kill switch.
- **Legal:** **not investment advice; not a security; no guaranteed returns;** check jurisdictional rules for **mining, crypto payments, custody, KYC/AML, tax, consumer protection, sanctions, seller payments**; **privacy (GDPR/CCPA-style)**; **your employment contract boundary (TaskWavePH/client); work-product ownership in writing; company accounts; no personal data storage;** legal review before launch. (Existing legal pages in MinerPicks; contract notes in pack.)
- **Honesty/anti-fraud:** no fabricated data; no fake miners/pools/vendors; no phishing; no impersonation; no scraping; attribution; sample-data clearly labeled; error-reporting; no manipulative marketing (existing voice rule: "no hype, no price promises"). No request that harms anyone; nothing here does.

## 12. Roadmap (phases; sequencing to confirm with boss)

**Phase 0 — Plan + decisions + research** *(this doc + `REPORT.md`)*
- Send boss the open questions (§14); confirm brand, scope, contract boundary, platform order, monetization, data/API access.
- Finish your boss's research list **separately** (not app build): virus-safe wallet + miner downloads, XMR test, NiceHash, Bitcoin Core pruned, second miner eval, OneMiners app + videos, **test bank-payment order (don't pay) + sales-contact report**. Evidence largely in your onboarding pack; nothing downloaded by me now.

**Phase 1 — Solid web foundation** *(reuse MinerPicks/NowMining)*
- Clear existing **launch blockers** (§8); commit/push uncommitted; prod Convex + env; sample purge; attribution; legal; real offers; email; re-query counts. Brand decision. **No rename until decided.**

**Phase 2 — Shared core + backend**
- Extract `packages/core` (profitability + types + formatting); backend extensions (rigs, mining sessions, pools, alerts, hosted-mining sync, audit). Shared UI/tokens. 

**Phase 3 — Desktop unified mining client**
- Tauri shell; **verified official XMRig** first (CPU/RandomX; real datapoint in `REPORT.md`); miner manager; pool/wallet config; monitoring; earnings; kill switch; then GPU miners + auto-switch; security review; signed releases.

**Phase 4 — Mobile apps**
- **Store app (Android + iOS, shared): remote monitor/control**; directory; hosted mining; wallet-view; push; biometrics; KYC; store compliance; test on real devices. Android store precedent exists (CircleHash). 
- **On-device mobile mining (your (a)):** separate **NON-store Android variant** (sideload/enterprise); **Rust/NDK mining engine**; official-port + **checksum + GPL + AV + safe kit + consent + not-profitable**; **can ALSO remote-control**; **iOS no.** *(Cannot list on Play; store app stays clean.)*

**Phase 5 — Hosted mining + wallet + seller platform**
- Official CircleHash/OneMiners integration **if contract**; optional OneKey; seller platform per boss model; marketplace/orders **only if decided** (not v1).

**Phase 6 — Hardening, compliance, launch**
- Security review; **legal sign-off**; audit logs; privacy; data-source license check; **honest disclaimers**; monitoring; incident response; store submission; support.

**Cross-cutting:** tests; typecheck/lint; accessibility; i18n (English first); monitoring; backups; no commits unless asked.

## 13. Reuse map (existing work → OneMining)

- **Reuse:** MinerPicks **profitability `lib/economics.ts` + data sources + attribution + policy + `lib/catalog.ts` fallback + skills `asicprofit-sync` / `miner-media-scout`** (+ reads from MinerPicks; **MinerPicks stays separate marketing app + own Convex; not one DB**); MinerPicks **components** where sensible (not required); **MinerPicks design system** (dark lime; tokens; wordmark; was NowMining→**MinerPicks**); OneMiners app **UX patterns** (not code unless licensed); your official **installers + checksums** knowledge; boss research outputs. **OneMining = separate app/repo/landing; shared `@onemining/core` package optional.**
- **Don't reuse:** scraped content; sample data in prod; unverified claims; `.env` secrets; unofficial binaries; OneMiners branding; **pre-contract demo code without written agreement**.
- **Existing repo:** keep `oneminers` intact; OneMining planning lives in `onemining\`; decide later whether OneMining = evolved MinerPicks inside `oneminers`, renamed `onemining`, or a new monorepo reusing packages. **No code changes yet.**

## 14. Open questions (need your / boss's answers before building)

**Product & brand**
1. Is OneMining a **separate unified app**, an **evolution of MinerPicks**, or a **rebrand**? Keep **MinerPicks** / **NowMining** / rename **OneMining**? Directory is `onemining`; app name ≠ directory name necessarily.
2. Brand options from your pack: **A** become CryptoSites' miner section / replace ASIC Board · **B** separate neutral brand · **C** live on OneMiners · separate **OneMining** app. Which?
3. Single app with two layers (§3), or **two products** (directory app + mining client)?
4. **On-device mining on mobile:** **YOU CHOSE (a) + control**; **but** Play bans + Apple rejects + not profitable + iOS no → **store app = remote control; on-device = separate non-store Android variant; NOT one app; NOT store-listed.** 
   4b. **"Make your own device like a miner app":** (a) on-device / (b) remote-control / (c) build hardware / (d) white-label. **Resolved: (a)+(b); not (c)/(d) v1.**
5. **v1 platform order:** web → desktop → Android/iOS? Or mobile first? Which desktop OSes?
6. **v1 mining scope:** CPU XMRig only first? GPU? NiceHash-style marketplace? ASIC remote control only?
7. **Which coins/algorithms** matter? (XMR first per boss; BTC + ASICs in directory.)

**Business & legal**
8. **Seller model:** 6 months free → $100/mo · neutral ranking · partner link · verification · cancel anytime? Or app-subscription / freemium / hosting-referral?
9. **Payments/wallet:** Stripe company; crypto; invoice; custodial vs self-custody; **KYC vendor**; payout verification; which entity receives money (not Philippine-registered note; your contracting entity vs client)?
10. **Legal entity** for OneMining; countries; **not-investment-advice** review; **your contract boundary** (pre-contract code reuse in writing; company accounts; no personal storage).
11. **Hosted mining:** integrate CircleHash/OneMiners officially? Any white-label/multi-tenant requirement? 
12. **Deadline / team / budget.**

**Technical**
13. **Stack:** **backend = ?** *(my pick Convex v1; see §6 backend deep-dive; **not strictly Postgres-better**; Postgres/Supabase/Neon runner-up; **not Free in prod**; coverage checklist before deciding)*. Tauri vs Electron? Expo RN vs Capacitor? Monorepo tooling?
14. **Repo/accounts ownership**; CI/CD; signed releases; Apple/Google dev accounts; domain.
15. **Data:** WhatToMine terms; other licensed sources; reuse CryptoSites data?; **reuse MinerPicks data via API/reads vs own?** (**separate app + own backend; not one DB v1**); attribution text.
16. **Mining software:** manage **external** official miners vs **bundle** verified binaries vs **built-in** miner; pool list; auto-switching methodology ("AI Boost" basis); telemetry path (agent vs pool API vs firmware).

## 15. Success metrics (proposal)

Honest profitability accuracy; **no fabricated data** incidents (0); data freshness; catalog coverage; **one calculation everywhere**; platform parity; desktop miner **verified-download rate** + share acceptance + uptime reported honestly; mobile remote-control reliability; security incidents (0); store approvals; attribution compliance; time-to-value; retention; seller adoption; legal sign-off; performance. **Not** "hashrate shown to user" as success; not guaranteed earnings.

## 16. Risks

- **Regulatory/legal** (crypto, custody, KYC, securities, tax, consumer, store, employment/contract, data). 
- **Custodial + key risk;** wallet loss; phishing; **miner malware**; **AV false positives**; unofficial binaries. 
- **Honesty/numbers** (inconsistent data; fabricated stats; unlabeled estimates; WhatToMine/license; **misleading profitability**; "AI Boost" claims). 
- **Hardware reality** (CPU/GPU/phone not profitable; energy; thermal; store policy on mobile mining; ASIC market). 
- **Scope sprawl** (5 platforms + mining engine + wallet + seller + hosted); **reuse vs rebuild**; **brand conflict with employer's OneMiners + CryptoSites**; multi-tenancy; **custody liability**; i18n; accessibility. 
- **Existing tech debt:** uncommitted changes; sample data; free-plan limits; unparked email; unresolved licenses; launch blockers; no importer tests; thin offers; `estimated` data; **docs/numbers drift**.

## 17. Immediate next actions

1. Review `REPORT.md` + this plan; pick brand + scope (§14) with boss; confirm contract boundary. 
2. Do NOT execute downloads/purchases/orders from the boss list as part of app building; keep research evidence separate. **Nothing downloaded or paid.** 
3. Clear MinerPicks launch blockers + re-query real counts; keep `oneminers` repo unchanged. 
4. On approval, scaffold monorepo + `packages/core` + Phase 1 tasks; **no code yet**.
