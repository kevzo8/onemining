// Live Monero network numbers, fetched on the server and cached for 5 minutes.
// Sources: SupportXMR public API (difficulty, block reward, height) and CoinGecko (price, 24h change).

export type MoneroNetwork = {
  difficulty: number;
  hashrateHs: number;
  blockRewardXmr: number;
  blockTimeSec: number;
  height: number;
  priceUsd: number | null;
  change24h: number | null;
  fetchedAt: number;
};

const BLOCK_TIME_SEC = 120;
const ATOMIC = 1e12;

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(6000), headers: { "User-Agent": "OneMining/0.1" } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

export async function getMoneroNetwork(): Promise<MoneroNetwork | null> {
  const [net, price] = await Promise.all([
    getJson<{ difficulty: number; value: number; height: number }>("https://www.supportxmr.com/api/network/stats"),
    getJson<{ monero?: { usd?: number; usd_24h_change?: number } }>(
      "https://api.coingecko.com/api/v3/simple/price?ids=monero&vs_currencies=usd&include_24hr_change=true",
    ),
  ]);
  if (!net?.difficulty) return null;
  return {
    difficulty: net.difficulty,
    hashrateHs: net.difficulty / BLOCK_TIME_SEC,
    blockRewardXmr: net.value / ATOMIC,
    blockTimeSec: BLOCK_TIME_SEC,
    height: net.height,
    priceUsd: price?.monero?.usd ?? null,
    change24h: price?.monero?.usd_24h_change ?? null,
    fetchedAt: Date.now(),
  };
}

/** XMR per day for a hashrate, before pool fee. */
export function xmrPerDay(hashrateHs: number, network: Pick<MoneroNetwork, "difficulty" | "blockRewardXmr">) {
  return (hashrateHs * 86400 * network.blockRewardXmr) / network.difficulty;
}

export function formatHashrate(hs: number) {
  if (hs >= 1e9) return `${(hs / 1e9).toFixed(2)} GH/s`;
  if (hs >= 1e6) return `${(hs / 1e6).toFixed(2)} MH/s`;
  if (hs >= 1e3) return `${(hs / 1e3).toFixed(2)} kH/s`;
  return `${Math.round(hs)} H/s`;
}
