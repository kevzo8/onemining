// Real numbers for the dashboard: Monero network (difficulty, block reward), XMR price,
// and, for the pools in lib/pools.ts (SupportXMR, MoneroOcean), the pool's own record for the payout address.
// Server-side so the browser doesn't call third parties directly; cached for 60 s.

import { NextResponse, type NextRequest } from "next/server";
import { poolFor } from "../../../lib/pools";

const MONERO_ADDRESS = /^[48][1-9A-HJ-NP-Za-km-z]{94}$/;
const ATOMIC = 1e12;
const SUPPORTXMR = "https://www.supportxmr.com/api";

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { next: { revalidate: 60 }, signal: AbortSignal.timeout(8000), headers: { "User-Agent": "OneMining/0.1" } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

type NetworkStats = { difficulty: number; value: number; height: number; ts: number };
type MinerStats = { hash: number; lastHash: number; totalHashes: number; validShares: number; invalidShares: number; amtPaid: number; amtDue: number };
type Payment = { pt: number; ts: number; amount: number; txnHash: string };

type PoolConfig = { pplns_fee?: number; min_wallet_payout?: number; manual_wallet?: number; payout_policy?: { minimumThreshold?: number; defaultThreshold?: number; feeFormula?: { maxFee?: number; zeroFeeThreshold?: number } } };

export async function GET(req: NextRequest) {
  const address = req.nextUrl.searchParams.get("address") ?? "";
  const preset = poolFor(req.nextUrl.searchParams.get("pool") ?? "");
  const valid = MONERO_ADDRESS.test(address);
  const ask = <T,>(path: string) => (valid && preset ? getJson<T>(`${preset.api}${path}`) : Promise.resolve(null));

  const [network, price, miner, payments, user, config] = await Promise.all([
    getJson<NetworkStats>(`${SUPPORTXMR}/network/stats`),
    getJson<{ monero?: { usd?: number } }>("https://api.coingecko.com/api/v3/simple/price?ids=monero&vs_currencies=usd"),
    ask<MinerStats>(`/miner/${address}/stats`),
    ask<Payment[]>(`/miner/${address}/payments?limit=10`),
    ask<{ payout_threshold?: number }>(`/user/${address}`),
    preset ? getJson<PoolConfig>(`${preset.api}/config`) : Promise.resolve(null),
  ]);

  // Lowest payout the pool lets you choose: MoneroOcean publishes it in payout_policy,
  // SupportXMR as manual_wallet (atomic units).
  const minPayoutXmr = config?.payout_policy?.minimumThreshold ?? (config?.manual_wallet ? config.manual_wallet / ATOMIC : preset?.minPayoutXmr ?? null);

  return NextResponse.json({
    network: network
      ? { difficulty: network.difficulty, blockRewardXmr: network.value / ATOMIC, height: network.height, blockTimeSec: 120 }
      : null,
    priceUsd: price?.monero?.usd ?? null,
    pool: preset
      ? miner
        ? {
            id: preset.id,
            name: preset.name,
            hashrate: miner.hash ?? 0,
            lastShareAt: miner.lastHash ? miner.lastHash * 1000 : null,
            validShares: miner.validShares ?? 0,
            invalidShares: miner.invalidShares ?? 0,
            pendingXmr: (miner.amtDue ?? 0) / ATOMIC,
            paidXmr: (miner.amtPaid ?? 0) / ATOMIC,
            // The address's own setting, else the pool's default for addresses that never set one.
            payoutThresholdXmr: user?.payout_threshold
              ? user.payout_threshold / ATOMIC
              : (config?.payout_policy?.defaultThreshold ?? (config?.min_wallet_payout ? config.min_wallet_payout / ATOMIC : null)),
            minPayoutXmr,
            feePercent: config?.pplns_fee ?? null,
            payments: (payments ?? []).slice(0, 10).map((p) => ({ at: p.ts * 1000, xmr: p.amount / ATOMIC, tx: p.txnHash })),
            statsUrl: preset.site,
          }
        : { id: preset.id, name: preset.name, unavailable: true, minPayoutXmr }
      : null,
    fetchedAt: Date.now(),
  });
}
