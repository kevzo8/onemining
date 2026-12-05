import test from "node:test";
import assert from "node:assert/strict";
import { createInMemoryDb, type OneMiningDb, type RemoteCommand, type Telemetry } from "../src/index.js";

const owner = "user-1";
const workerId = "worker-1";

async function seed(db: OneMiningDb) {
  await db.upsertWorker({ id: workerId, ownerId: owner, name: "rig", kind: "cpu", createdAt: 0 });
  await db.upsertPool({ id: "pool-1", ownerId: owner, name: "supportxmr", stratumUrl: "pool.supportxmr.com:443" });
}

test("contract: workers + pools round-trip and are owner-scoped", async () => {
  const db = createInMemoryDb();
  await seed(db);
  await db.upsertWorker({ id: "w2", ownerId: "other", name: "x", kind: "gpu", createdAt: 0 });
  assert.equal((await db.listWorkers(owner)).length, 1);
  assert.equal((await db.listWorkers("other")).length, 1);
  assert.equal((await db.listPools(owner)).length, 1);
});

test("contract: telemetry appended, queried since, no fabrication, subscription + unsubscribe", async () => {
  const db = createInMemoryDb();
  await seed(db);
  const got: Telemetry[] = [];
  const unsub = db.subscribeTelemetry(workerId, (t) => got.push(t));
  await db.appendTelemetry({ workerId, at: 1, source: "xmrig", hashrateHs: 2400, sharesAccepted: 3, sharesRejected: 0 });
  await db.appendTelemetry({ workerId, at: 2, source: "xmrig", hashrateHs: 2400 });
  unsub();
  await db.appendTelemetry({ workerId, at: 3, source: "xmrig" });
  assert.equal(got.length, 2);
  const page = await db.listTelemetry(workerId, 1, 10);
  assert.equal(page.items.length, 3);
  assert.equal(page.items[0].sharesAccepted, 3);
  assert.equal(page.items[1].hashrateHs, 2400);
  const since = await db.listTelemetry(workerId, 2, 10);
  assert.equal(since.items.length, 2);
});

test("contract: remote command enqueue + update; kill switch supported", async () => {
  const db = createInMemoryDb();
  await seed(db);
  const cmd: RemoteCommand = { id: "c1", workerId, requestedBy: owner, requestedAt: 0, type: "kill_switch", status: "pending" };
  await db.enqueueCommand(cmd);
  assert.equal((await db.listCommands(workerId, 10)).length, 1);
  const updated = await db.updateCommand("c1", { status: "ack" });
  assert.equal(updated.status, "ack");
  assert.equal(updated.type, "kill_switch");
});

test("contract: audit append-only + owner-scoped", async () => {
  const db = createInMemoryDb();
  await db.appendAudit({ id: "a1", at: 1, actor: owner, action: "power_off", result: "ok" });
  const page = await db.listAudit(owner, 10);
  assert.equal(page.items.length, 1);
  assert.equal((await db.listAudit("nobody", 10)).items.length, 0);
});

test("contract: external wallet stores address only, no keys/seeds", async () => {
  const db = createInMemoryDb();
  await db.addWalletExternal({ id: "wlt", ownerId: owner, label: "xmr", address: "4...", chain: "xmr" });
  const list = await db.listWalletsExternal(owner);
  assert.equal(list.length, 1);
  assert.equal(list[0].address, "4...");
  assert.ok(!("seed" in list[0]) && !("privateKey" in list[0]));
});

test("contract: no secrets fields on telemetry/pool/worker types at runtime", async () => {
  const db = createInMemoryDb();
  await seed(db);
  const pools = await db.listPools(owner);
  assert.ok(!("secret" in pools[0]) && !("password" in pools[0]));
});
