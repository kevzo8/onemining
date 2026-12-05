// Real numbers for the dashboard: Monero network (difficulty, block reward), XMR price,
// and — for SupportXMR users — the pool's own record for the payout address.
// Server-side so the browser doesn't call third parties directly; cached for 60 s.

import { NextResponse, type NextRequest } from "next/server";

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

export async function GET(req: NextRequest) {
  const address = req.nextUrl.searchParams.get("address") ?? "";
  const pool = (req.nextUrl.searchParams.get("pool") ?? "").toLowerCase();
  const isSupportXmr = pool.includes("supportxmr.com");
  const valid = MONERO_ADDRESS.test(address);

  const [network, price, miner, payments] = await Promise.all([
    getJson<NetworkStats>(`${SUPPORTXMR}/network/stats`),
    getJson<{ monero?: { usd?: number } }>("https://api.coingecko.com/api/v3/simple/price?ids=monero&vs_currencies=usd"),
    valid && isSupportXmr ? getJson<MinerStats>(`${SUPPORTXMR}/miner/${address}/stats`) : Promise.resolve(null),
    valid && isSupportXmr ? getJson<Payment[]>(`${SUPPORTXMR}/miner/${address}/payments?limit=10`) : Promise.resolve(null),
  ]);

  return NextResponse.json({
    network: network
      ? { difficulty: network.difficulty, blockRewardXmr: network.value / ATOMIC, height: network.height, blockTimeSec: 120 }
      : null,
    priceUsd: price?.monero?.usd ?? null,
    pool: isSupportXmr
      ? miner
        ? {
            name: "SupportXMR",
            hashrate: miner.hash ?? 0,
            lastShareAt: miner.lastHash ? miner.lastHash * 1000 : null,
            validShares: miner.validShares ?? 0,
            invalidShares: miner.invalidShares ?? 0,
            pendingXmr: (miner.amtDue ?? 0) / ATOMIC,
            paidXmr: (miner.amtPaid ?? 0) / ATOMIC,
            payments: (payments ?? []).slice(0, 10).map((p) => ({ at: p.ts * 1000, xmr: p.amount / ATOMIC, tx: p.txnHash })),
            statsUrl: `https://www.supportxmr.com/#/dashboard?address=${address}`,
          }
        : { name: "SupportXMR", unavailable: true }
      : null,
    fetchedAt: Date.now(),
  });
}
