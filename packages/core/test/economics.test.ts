import test from "node:test";
import assert from "node:assert/strict";
import {
  unitMultiplier,
  hashrateToHs,
  bestUnit,
  revenueOnCoin,
  minerRevenues,
  dailyProfit,
  breakEvenElectricity,
  roiDays,
  DEFAULT_SETTINGS,
  MIN_VOLUME_USD,
  MAX_NETWORK_SHARE,
  type CoinNetwork,
  type MarketSnapshot,
} from "../src/index.js";

const btc: CoinNetwork = {
  id: "Bitcoin",
  tag: "BTC",
  name: "Bitcoin",
  algorithm: "SHA-256",
  blockTimeSec: 600,
  blockReward: 3.125,
  nethashHs: 500e18,
  priceUsd: 60_000,
  volume24hUsd: 1_000_000_000,
};

test("unitMultiplier parses prefixes and falls back to 1", () => {
  assert.equal(unitMultiplier("H/s"), 1);
  assert.equal(unitMultiplier("kH/s"), 1e3);
  assert.equal(unitMultiplier("MH/s"), 1e6);
  assert.equal(unitMultiplier("GH/s"), 1e9);
  assert.equal(unitMultiplier("TH/s"), 1e12);
  assert.equal(unitMultiplier("PH/s"), 1e15);
  assert.equal(unitMultiplier("kSol/s"), 1e3);
  assert.equal(unitMultiplier("nonsense"), 1);
});

test("hashrateToHs converts to base H/s", () => {
  assert.equal(hashrateToHs(1, "TH/s"), 1e12);
  assert.equal(hashrateToHs(2, "kH/s"), 2_000);
});

test("bestUnit picks a readable unit and Sol for equihash", () => {
  assert.deepEqual(bestUnit(473e12, "SHA-256"), { value: 473, unit: "TH/s" });
  assert.equal(bestUnit(0, "SHA-256").unit, "H/s");
  assert.equal(bestUnit(1e6, "Equihash").unit, "MSol/s");
});

test("revenueOnCoin matches the documented model", () => {
  const coin: CoinNetwork = { ...btc, nethashHs: 100, blockTimeSec: 600, blockReward: 1, priceUsd: 100, volume24hUsd: 1e9 };
  const r = revenueOnCoin(1, coin);
  assert.equal(r.share, 0.01);
  assert.equal(r.coinsPerDay, 1.44);
  assert.equal(r.usdPerDay, 144);
  assert.equal(r.caution, undefined);
});

test("caution flags dominant share and illiquid coins; unknown network yields zero, not invented", () => {
  assert.equal(revenueOnCoin(10, { ...btc, nethashHs: 100 }).caution, "dominant");
  assert.ok(MAX_NETWORK_SHARE === 0.05);
  assert.equal(revenueOnCoin(1, { ...btc, volume24hUsd: MIN_VOLUME_USD - 1 }).caution, "illiquid");
  const empty = revenueOnCoin(1e12, { ...btc, nethashHs: 0 });
  assert.equal(empty.share, 0);
  assert.equal(empty.usdPerDay, 0);
});

test("dailyProfit = income - poolFee - electricity; can be negative", () => {
  const p = dailyProfit(10, 100, { electricity: 0.07, poolFee: 1 });
  assert.equal(p.income, 10);
  assert.equal(p.poolFees, 0.1);
  assert.ok(Math.abs(p.electricity - (0.1 * 24 * 0.07)) < 1e-9);
  assert.ok(Math.abs(p.profit - (10 - 0.1 - 0.1 * 24 * 0.07)) < 1e-9);
  assert.ok(dailyProfit(0.01, 50, DEFAULT_SETTINGS).profit < 0);
  assert.deepEqual(DEFAULT_SETTINGS, { electricity: 0.07, poolFee: 1 });
});

test("breakEvenElectricity + roiDays", () => {
  assert.ok(Math.abs(breakEvenElectricity(10, 100, 1) - ((10 * 0.99) / (0.1 * 24))) < 1e-9);
  assert.equal(breakEvenElectricity(10, 0, 1), 0);
  assert.equal(roiDays(100, 5), 20);
  assert.equal(roiDays(100, 0), null);
  assert.equal(roiDays(100, -1), null);
});

test("minerRevenues: algorithm fallback, per-coin hashrate, merged LTC+DOGE", () => {
  const ltc: CoinNetwork = { id: "Litecoin", tag: "LTC", name: "Litecoin", algorithm: "Scrypt", blockTimeSec: 150, blockReward: 6.25, nethashHs: 1e9, priceUsd: 80 };
  const doge: CoinNetwork = { id: "Dogecoin", tag: "DOGE", name: "Dogecoin", algorithm: "Scrypt", blockTimeSec: 60, blockReward: 10000, nethashHs: 1e12, priceUsd: 0.1 };
  const market: MarketSnapshot = { coins: [btc, ltc, doge], btcUsd: 60_000, updatedAt: 0, source: "snapshot" };
  const rows = minerRevenues({ hashrate: 1, unit: "TH/s", algorithm: "Scrypt" }, market);
  const ids = rows.map((r) => r.id);
  assert.ok(ids.includes("LTC+DOGE"));
  assert.ok(!ids.includes("Bitcoin"));
  const merged = rows.find((r) => r.id === "LTC+DOGE")!;
  assert.deepEqual(merged.merged, ["LTC", "DOGE"]);
});

test("phone-scale hashrate is not profitable (honesty): profit < 0", () => {
  const coin: CoinNetwork = { id: "Monero", tag: "XMR", name: "Monero", algorithm: "RandomX", blockTimeSec: 120, blockReward: 0.6, nethashHs: 4e9, priceUsd: 150 };
  const phoneHs = 500;
  const rev = revenueOnCoin(phoneHs, coin);
  const p = dailyProfit(rev.usdPerDay, 8, DEFAULT_SETTINGS);
  assert.ok(p.income < p.electricity + p.poolFees);
  assert.ok(p.profit < 0);
});
