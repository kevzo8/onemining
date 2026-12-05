/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { expect, test, vi } from "vitest";
import schema from "./schema.js";
import { api } from "./_generated/api.js";

const modules = import.meta.glob("./**/*.ts");

const KEY_A = "a".repeat(43);
const KEY_B = "b".repeat(43);
const TOKEN = "t".repeat(43);
const ADDRESS = "44AFFq5kSiGBoZ4NMDwYtN18obc8AemS33DBLWs3H7otXft3XjrpDtQGv7SqSsaBYBb98uNbr2VBBEt7f2wfn3RVGQBEP3A";

async function setup() {
  const t = convexTest(schema, modules);
  await t.mutation(api.mining.createAccount, { key: KEY_A });
  await t.mutation(api.mining.createAccount, { key: KEY_B });
  await t.mutation(api.mining.updateSettings, { key: KEY_A, payoutAddress: ADDRESS, pool: "pool.supportxmr.com:443", threadsHint: 50 });
  const { code } = await t.mutation(api.mining.createPairing, { key: KEY_A });
  const { rigId } = await t.mutation(api.mining.claimPairing, { code, token: TOKEN, name: "Office PC", platform: "win32-x64", cpu: "Test CPU" });
  return { t, rigId, code };
}

test("pair a rig, report, and see it live on the dashboard", async () => {
  const { t } = await setup();
  const config = await t.query(api.mining.agentConfig, { token: TOKEN });
  expect(config).toEqual({ rigName: "Office PC", payoutAddress: ADDRESS, pool: "pool.supportxmr.com:443", threadsHint: 50 });

  // updateSettings queued a reconfigure before the rig existed, so nothing is pending yet.
  const commands = await t.mutation(api.mining.report, { token: TOKEN, state: "mining", hashrate10s: 2400, hashrate60s: 2350, sharesGood: 3, sharesTotal: 3, threads: 4 });
  expect(commands).toEqual([]);

  const dash = await t.query(api.mining.dashboard, { key: KEY_A });
  expect(dash.rigs).toHaveLength(1);
  expect(dash.rigs[0].status?.state).toBe("mining");
  expect(dash.rigs[0].status?.hashrate60s).toBe(2350);
  expect(dash.rigs[0].status?.sharesGood).toBe(3);

  // One chart sample per minute, not per report.
  await t.mutation(api.mining.report, { token: TOKEN, state: "mining", hashrate60s: 2400 });
  const history = await t.query(api.mining.rigHistory, { key: KEY_A, rigId: dash.rigs[0].id, since: 0 });
  expect(history).toHaveLength(1);
});

test("dashboard commands reach the agent and are acknowledged", async () => {
  const { t, rigId } = await setup();
  await t.mutation(api.mining.sendCommand, { key: KEY_A, rigId, type: "restart" });
  await t.mutation(api.mining.sendCommand, { key: KEY_A, rigId, type: "stop" }); // replaces the restart
  const commands = await t.mutation(api.mining.report, { token: TOKEN, state: "mining" });
  expect(commands.map((c) => c.type)).toEqual(["stop"]);
  await t.mutation(api.mining.ackCommand, { token: TOKEN, commandId: commands[0].id, ok: true });
  expect(await t.mutation(api.mining.report, { token: TOKEN, state: "stopped" })).toEqual([]);

  // Settings change asks linked rigs to reconfigure.
  await t.mutation(api.mining.updateSettings, { key: KEY_A, payoutAddress: ADDRESS, pool: "pool.supportxmr.com:443", threadsHint: 75 });
  const next = await t.mutation(api.mining.report, { token: TOKEN, state: "stopped" });
  expect(next.map((c) => c.type)).toEqual(["reconfigure"]);
  expect((await t.query(api.mining.agentConfig, { token: TOKEN })).threadsHint).toBe(75);
});

test("another account cannot see or control the rig", async () => {
  const { t, rigId } = await setup();
  expect((await t.query(api.mining.dashboard, { key: KEY_B })).rigs).toHaveLength(0);
  await expect(t.mutation(api.mining.sendCommand, { key: KEY_B, rigId, type: "stop" })).rejects.toThrow(/Rig not found/);
  await expect(t.query(api.mining.rigHistory, { key: KEY_B, rigId, since: 0 })).rejects.toThrow(/Rig not found/);
  await expect(t.mutation(api.mining.removeRig, { key: KEY_B, rigId })).rejects.toThrow(/Rig not found/);
});

test("bad keys, tokens, codes and settings are rejected", async () => {
  const { t, code } = await setup();
  await expect(t.query(api.mining.dashboard, { key: "c".repeat(43) })).rejects.toThrow(/Account not found/);
  await expect(t.query(api.mining.dashboard, { key: "short" })).rejects.toThrow(/Invalid account key/);
  await expect(t.mutation(api.mining.report, { token: "x".repeat(43), state: "mining" })).rejects.toThrow(/not linked/);
  // Codes are single use.
  await expect(t.mutation(api.mining.claimPairing, { code, token: "y".repeat(43), name: "Again", platform: "linux-x64" })).rejects.toThrow(/wrong or expired/);
  await expect(
    t.mutation(api.mining.updateSettings, { key: KEY_A, payoutAddress: "bc1qnotmonero", pool: "pool.supportxmr.com:443", threadsHint: 50 }),
  ).rejects.toThrow(/Monero address/);
  await expect(t.mutation(api.mining.updateSettings, { key: KEY_A, payoutAddress: ADDRESS, pool: "http://evil", threadsHint: 50 })).rejects.toThrow(/host:port/);
  await expect(t.mutation(api.mining.createPairing, { key: KEY_B })).rejects.toThrow(/payout address/);
});

test("pairing codes expire after 10 minutes", async () => {
  vi.useFakeTimers();
  try {
    const t = convexTest(schema, modules);
    await t.mutation(api.mining.createAccount, { key: KEY_A });
    await t.mutation(api.mining.updateSettings, { key: KEY_A, payoutAddress: ADDRESS, pool: "pool.supportxmr.com:443", threadsHint: 50 });
    const { code } = await t.mutation(api.mining.createPairing, { key: KEY_A });
    vi.advanceTimersByTime(11 * 60_000);
    await expect(t.mutation(api.mining.claimPairing, { code, token: TOKEN, name: "Late", platform: "linux-x64" })).rejects.toThrow(/wrong or expired/);
  } finally {
    vi.useRealTimers();
  }
});

test("removing a rig revokes its token", async () => {
  const { t, rigId } = await setup();
  await t.mutation(api.mining.removeRig, { key: KEY_A, rigId });
  await expect(t.query(api.mining.agentConfig, { token: TOKEN })).rejects.toThrow(/not linked/);
  expect((await t.query(api.mining.dashboard, { key: KEY_A })).rigs).toHaveLength(0);
});
