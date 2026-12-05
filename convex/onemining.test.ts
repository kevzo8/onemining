/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import schema from "./schema.js";
import { api } from "./_generated/api.js";

const modules = import.meta.glob("./**/*.ts");

test("contract on real Convex schema + functions, authenticated identity", async () => {
  const t = convexTest(schema, modules);
  const user = t.withIdentity({ tokenIdentifier: "user-1" });

  const workerId = await user.mutation(api.onemining.upsertWorker, { name: "rig", kind: "cpu", algorithm: "RandomX" });
  const workers = await user.query(api.onemining.listWorkers, {});
  expect(workers.length).toBe(1);
  expect(workers[0].name).toBe("rig");

  await user.mutation(api.onemining.appendTelemetry, { workerId, at: 1, source: "sample", hashrateHs: 2400, sharesAccepted: 3, sharesRejected: 0 });
  const telemetry = await user.query(api.onemining.listTelemetry, { workerId, since: 0, limit: 10 });
  expect(telemetry.length).toBe(1);
  expect(telemetry[0].hashrateHs).toBe(2400);
  expect(telemetry[0].sharesAccepted).toBe(3);

  const cmdId = await user.mutation(api.onemining.enqueueCommand, { workerId, type: "kill_switch" });
  const updated = await user.mutation(api.onemining.updateCommand, { id: cmdId, status: "ack" });
  expect(updated?.status).toBe("ack");
  const commands = await user.query(api.onemining.listCommands, { workerId, limit: 10 });
  expect(commands.length).toBe(1);
  expect(commands[0].type).toBe("kill_switch");

  await user.mutation(api.onemining.appendAudit, { at: 1, action: "power_off", result: "ok" });
  const audit = await user.query(api.onemining.listAudit, { limit: 10 });
  expect(audit.length).toBe(1);
  expect(audit[0].actor).toBe("user-1");

  await user.mutation(api.onemining.addWalletExternal, { label: "xmr", address: "4ABC", chain: "xmr" });
  const wallets = await user.query(api.onemining.listWalletsExternal, {});
  expect(wallets.length).toBe(1);
  expect(wallets[0].address).toBe("4ABC");
});

test("unauthenticated rejected", async () => {
  const t = convexTest(schema, modules);
  await expect(t.query(api.onemining.listWorkers, {})).rejects.toThrow("not authenticated");
});

test("owner scoping: user-2 cannot see user-1 data", async () => {
  const t = convexTest(schema, modules);
  const u1 = t.withIdentity({ tokenIdentifier: "user-1" });
  const u2 = t.withIdentity({ tokenIdentifier: "user-2" });
  await u1.mutation(api.onemining.upsertWorker, { name: "rig", kind: "cpu" });
  expect((await u1.query(api.onemining.listWorkers, {})).length).toBe(1);
  expect((await u2.query(api.onemining.listWorkers, {})).length).toBe(0);
});
