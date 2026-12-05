import test from "node:test";
import assert from "node:assert/strict";
import {
  OFFICIAL_MINER_SOURCES,
  isOfficialMinerSource,
  buildXmrigConfig,
  buildXmrigCommand,
  clampThreads,
  sha256HexMatches,
  ONDEVICE_STORE_NOTE,
} from "../src/index.js";

test("official XMRig source allowlist; reject unknown/unofficial", () => {
  assert.ok(OFFICIAL_MINER_SOURCES.some((s) => s.name === "XMRig"));
  assert.ok(isOfficialMinerSource("XMRig", "https://github.com/xmrig/xmrig/releases"));
  assert.ok(isOfficialMinerSource("xmrig", "https://github.com/xmrig/xmrig/releases/download/v6.27.0/x.zip"));
  assert.ok(!isOfficialMinerSource("XMRig", "https://random-site.example/xmrig.zip"));
  assert.ok(!isOfficialMinerSource("FakeMiner", "https://github.com/xmrig/xmrig/releases"));
});

test("XMRig GPL + checksum + safe kit notes; not profitable", () => {
  const src = OFFICIAL_MINER_SOURCES.find((s) => s.name === "XMRig")!;
  assert.equal(src.license, "GPL-3.0");
  assert.equal(src.checksumFile, "SHA256SUMS");
  assert.ok(ONDEVICE_STORE_NOTE.includes("NOT profitable"));
});

test("buildXmrigConfig matches verified flow; no secrets; tls default; threads clamped", () => {
  const cfg = buildXmrigConfig({ poolUrl: "pool.supportxmr.com:443", xmrAddress: "4ABC", workerName: "one", cpuMaxThreadsHint: 50 });
  assert.equal(cfg.pools[0].url, "pool.supportxmr.com:443");
  assert.equal(cfg.pools[0].user, "4ABC");
  assert.equal(cfg.pools[0].tls, true);
  assert.equal(cfg.cpu["max-threads-hint"], 50);
  assert.ok(!JSON.stringify(cfg).toLowerCase().includes("seed"));
  assert.ok(!JSON.stringify(cfg).toLowerCase().includes("privatekey"));
});

test("buildXmrigCommand reproduces verified CLI", () => {
  const args = buildXmrigCommand({ poolUrl: "pool.supportxmr.com:443", xmrAddress: "4ABC", workerName: "laptop-test", cpuMaxThreadsHint: 50 });
  assert.deepEqual(args, ["xmrig", "-o", "pool.supportxmr.com:443", "-u", "4ABC", "-p", "laptop-test", "--cpu-max-threads-hint", "50", "--tls"]);
});

test("clampThreads bounds 1..100 default 50", () => {
  assert.equal(clampThreads(), 50);
  assert.equal(clampThreads(0), 1);
  assert.equal(clampThreads(999), 100);
  assert.equal(clampThreads(NaN), 50);
});

test("sha256HexMatches verifies 64-hex equality (case-insensitive); not a real checksum of a real file", () => {
  const h = "a".repeat(64);
  assert.ok(sha256HexMatches(h, h));
  assert.ok(sha256HexMatches(h.toUpperCase(), h));
  assert.ok(!sha256HexMatches("a".repeat(63), "a".repeat(63)));
  assert.ok(!sha256HexMatches("a".repeat(64), "b".repeat(64)));
});
