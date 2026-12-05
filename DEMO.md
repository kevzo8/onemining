# OneMining — Demo Sheet (for presentation)

## Live right now
- App: **http://localhost:3001** (`npm run dev` from the repo root; port 3001 if 3000 busy)
- Cloud backend: **https://animated-ocelot-497.convex.cloud** (Convex dev deployment) — deployed, responding 200

## Run it
```powershell
npm run dev                      # web app on http://localhost:3000
npm run agent -- pair ABCD-2345  # on the mining computer (code from Dashboard -> Add a rig)
npm run agent -- start           # downloads official XMRig, verifies SHA-256, mines, reports live
```
Windows Defender quarantines XMRig even when genuine. The agent never changes antivirus settings; it prints the one folder
(`%USERPROFILE%\.onemining\xmrig`) the user may choose to exclude.

## 5-minute demo flow
1. **Dashboard `/dashboard`**: create (no email; account key), add Monero address, **Add a rig** -> pairing code.
2. **Agent**: `pair` then `start` on any Windows/macOS/Linux PC. Rig appears live: hashrate, shares, uptime, threads, ping.
3. **Remote control**: Stop / Start / Restart from the dashboard; settings changes (pool, CPU %) reach running rigs in ~10 s.
4. **Earnings**: real SupportXMR balance (pending/paid), live Monero difficulty + reward, XMR price; daily estimate vs electricity.
5. **Engineering proof**: `npm test` · `npx vitest run` (9 backend tests incl. cross-account denial) · `npm run typecheck` · `npm run build`.

## What is REAL vs not done yet
| Real (works today) | Not done yet |
|---|---|
| Desktop agent: official XMRig download + SHA-256 check + run + live stats | Signed one-click installer (agent runs via Node.js today) |
| Pairing with one-time codes; per-rig secret tokens (only hashes stored) | Email/password or passkey login (v1 uses an account key) |
| Live dashboard (Convex, realtime), 3-day hashrate history | GPU mining, other coins, ASIC remote control |
| Remote stop/start/restart/reconfigure, acknowledged by the agent | Temperature / power readings (XMRig doesn't report them) |
| Real pool balance + payments (SupportXMR), real network data + price | Mobile app; store submission |
| Profit math + education pages | Production Convex deployment + hosting; legal sign-off |

## One-line architecture
Next.js web + Convex backend behind a swappable DB adapter, with a mining engine that generates configs for official verified miner binaries — store apps control/observe, mining runs on desktop and a separate non-store Android build.

## Non-negotiables to keep in the pitch
- Phone/CPU mining is **not profitable after electricity, heat, battery wear** — we say so.
- No fabricated data, no fake hashrate, no secrets stored.
- Official miner sources only, SHA-256 verified; kill switch always available.
- Not investment advice.
