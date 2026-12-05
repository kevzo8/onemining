// Live mining: accounts (secret key), rig pairing, agent reports, remote commands.
//
// Auth model (v1, no passwords):
// - The browser makes a random account key and keeps it; the server stores only SHA-256(key).
// - A rig is linked with a short one-time pairing code (10 minutes). The agent makes its own
//   random rig token and sends it once; the server stores only SHA-256(token).
// Nobody can read or control a rig without the account key or the rig token.

import { ConvexError, v } from "convex/values";
import { internalMutation, mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";

export const DEFAULT_POOL = "pool.supportxmr.com:443";
const PAIRING_TTL_MS = 10 * 60_000;
const SAMPLE_EVERY_MS = 55_000;
const SAMPLE_RETENTION_MS = 3 * 86_400_000;
const MAX_RIGS = 20;

// Standard (4…) and subaddress (8…) Monero addresses, 95 base58 characters.
const MONERO_ADDRESS = /^[48][1-9A-HJ-NP-Za-km-z]{94}$/;
// host:port, no scheme, no credentials.
const POOL = /^[a-z0-9.-]{3,253}:\d{2,5}$/i;

async function sha256(text: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function checkSecret(secret: string, what: string) {
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(secret)) throw new ConvexError(`Invalid ${what}.`);
}

async function accountByKey(ctx: QueryCtx, key: string): Promise<Doc<"accounts">> {
  checkSecret(key, "account key");
  const keyHash = await sha256(key);
  const found = await ctx.db
    .query("accounts")
    .withIndex("by_keyHash", (q) => q.eq("keyHash", keyHash))
    .unique();
  if (!found) throw new ConvexError("Account not found. Check your account key.");
  return found;
}

async function rigByToken(ctx: QueryCtx, token: string): Promise<Doc<"rigs">> {
  checkSecret(token, "rig token");
  const hash = await sha256(token);
  const rig = await ctx.db
    .query("rigs")
    .withIndex("by_tokenHash", (q) => q.eq("tokenHash", hash))
    .unique();
  if (!rig) throw new ConvexError("This rig is not linked any more. Pair it again from the dashboard.");
  return rig;
}

async function ownedRig(ctx: QueryCtx, account: Doc<"accounts">, rigId: Id<"rigs">) {
  const rig = await ctx.db.get(rigId);
  if (!rig || rig.accountId !== account._id) throw new ConvexError("Rig not found.");
  return rig;
}

// ---------------------------------------------------------------- account (browser)

export const createAccount = mutation({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    checkSecret(args.key, "account key");
    const keyHash = await sha256(args.key);
    const existing = await ctx.db
      .query("accounts")
      .withIndex("by_keyHash", (q) => q.eq("keyHash", keyHash))
      .unique();
    if (existing) return null;
    await ctx.db.insert("accounts", { keyHash, pool: DEFAULT_POOL, threadsHint: 50, createdAt: Date.now() });
    return null;
  },
});

export const updateSettings = mutation({
  args: { key: v.string(), payoutAddress: v.string(), pool: v.string(), threadsHint: v.number() },
  handler: async (ctx, args) => {
    const account = await accountByKey(ctx, args.key);
    const payoutAddress = args.payoutAddress.trim();
    const pool = args.pool.trim().toLowerCase();
    if (!MONERO_ADDRESS.test(payoutAddress)) {
      throw new ConvexError("That doesn't look like a Monero address. It should start with 4 or 8 and be 95 characters long.");
    }
    if (!POOL.test(pool)) throw new ConvexError("Pool must look like host:port, for example pool.supportxmr.com:443.");
    const threadsHint = Math.round(args.threadsHint);
    if (!(threadsHint >= 10 && threadsHint <= 100)) throw new ConvexError("CPU use must be between 10% and 100%.");
    await ctx.db.patch(account._id, { payoutAddress, pool, threadsHint });

    // Ask every linked rig to pick up the new settings.
    const rigs = await ctx.db
      .query("rigs")
      .withIndex("by_accountId", (q) => q.eq("accountId", account._id))
      .take(MAX_RIGS);
    for (const rig of rigs) await queueCommand(ctx, rig._id, "reconfigure");
    return null;
  },
});

/** Everything the dashboard needs, live. `lastSeenAt` is compared with the clock on the client. */
export const dashboard = query({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    const account = await accountByKey(ctx, args.key);
    const rigs = await ctx.db
      .query("rigs")
      .withIndex("by_accountId", (q) => q.eq("accountId", account._id))
      .take(MAX_RIGS);
    const rows = await Promise.all(
      rigs.map(async (rig) => {
        const status = await ctx.db
          .query("rigStatus")
          .withIndex("by_rigId", (q) => q.eq("rigId", rig._id))
          .unique();
        const pending = await ctx.db
          .query("rigCommands")
          .withIndex("by_rigId_and_status", (q) => q.eq("rigId", rig._id).eq("status", "pending"))
          .take(5);
        return {
          id: rig._id,
          name: rig.name,
          platform: rig.platform,
          cpu: rig.cpu ?? null,
          createdAt: rig.createdAt,
          status: status ? { ...status, _id: undefined, rigId: undefined, accountId: undefined } : null,
          pending: pending.map((command) => command.type),
        };
      }),
    );
    return {
      payoutAddress: account.payoutAddress ?? null,
      pool: account.pool,
      threadsHint: account.threadsHint,
      rigs: rows,
    };
  },
});

export const rigHistory = query({
  args: { key: v.string(), rigId: v.id("rigs"), since: v.number() },
  handler: async (ctx, args) => {
    const account = await accountByKey(ctx, args.key);
    await ownedRig(ctx, account, args.rigId);
    const rows = await ctx.db
      .query("rigSamples")
      .withIndex("by_rigId_and_at", (q) => q.eq("rigId", args.rigId).gte("at", args.since))
      .take(1500);
    return rows.map((row) => ({ at: row.at, hashrate: row.hashrate, sharesGood: row.sharesGood, sharesTotal: row.sharesTotal }));
  },
});

export const createPairing = mutation({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    const account = await accountByKey(ctx, args.key);
    if (!account.payoutAddress) throw new ConvexError("Add your Monero payout address first.");
    const rigs = await ctx.db
      .query("rigs")
      .withIndex("by_accountId", (q) => q.eq("accountId", account._id))
      .take(MAX_RIGS);
    if (rigs.length >= MAX_RIGS) throw new ConvexError(`You can link up to ${MAX_RIGS} rigs.`);

    // Drop this account's old codes.
    const old = await ctx.db
      .query("pairings")
      .withIndex("by_accountId", (q) => q.eq("accountId", account._id))
      .take(50);
    for (const row of old) await ctx.db.delete(row._id);

    // No 0/O/1/I to avoid typos.
    const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    let code = "";
    for (let i = 0; i < 8; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
    code = `${code.slice(0, 4)}-${code.slice(4)}`;
    const expiresAt = Date.now() + PAIRING_TTL_MS;
    await ctx.db.insert("pairings", { code, accountId: account._id, expiresAt });
    return { code, expiresAt };
  },
});

export const renameRig = mutation({
  args: { key: v.string(), rigId: v.id("rigs"), name: v.string() },
  handler: async (ctx, args) => {
    const account = await accountByKey(ctx, args.key);
    await ownedRig(ctx, account, args.rigId);
    const name = args.name.trim().slice(0, 40);
    if (!name) throw new ConvexError("Enter a name.");
    await ctx.db.patch(args.rigId, { name });
    return null;
  },
});

export const removeRig = mutation({
  args: { key: v.string(), rigId: v.id("rigs") },
  handler: async (ctx, args) => {
    const account = await accountByKey(ctx, args.key);
    await ownedRig(ctx, account, args.rigId);
    const status = await ctx.db
      .query("rigStatus")
      .withIndex("by_rigId", (q) => q.eq("rigId", args.rigId))
      .unique();
    if (status) await ctx.db.delete(status._id);
    for (const state of ["pending", "done", "failed"] as const) {
      const commands = await ctx.db
        .query("rigCommands")
        .withIndex("by_rigId_and_status", (q) => q.eq("rigId", args.rigId).eq("status", state))
        .take(200);
      for (const command of commands) await ctx.db.delete(command._id);
    }
    await ctx.db.delete(args.rigId);
    // Samples are removed by the retention job; schedule an early cleanup for this rig.
    await ctx.scheduler.runAfter(0, internal.mining.deleteSamples, { rigId: args.rigId });
    return null;
  },
});

async function queueCommand(ctx: MutationCtx, rigId: Id<"rigs">, type: Doc<"rigCommands">["type"]) {
  const pending = await ctx.db
    .query("rigCommands")
    .withIndex("by_rigId_and_status", (q) => q.eq("rigId", rigId).eq("status", "pending"))
    .take(20);
  // Only the latest start/stop/restart wins; reconfigure is never duplicated.
  for (const command of pending) {
    if (command.type === type || (type !== "reconfigure" && command.type !== "reconfigure")) {
      await ctx.db.delete(command._id);
    }
  }
  await ctx.db.insert("rigCommands", { rigId, type, status: "pending", requestedAt: Date.now() });
}

export const sendCommand = mutation({
  args: { key: v.string(), rigId: v.id("rigs"), type: v.union(v.literal("stop"), v.literal("start"), v.literal("restart")) },
  handler: async (ctx, args) => {
    const account = await accountByKey(ctx, args.key);
    await ownedRig(ctx, account, args.rigId);
    await queueCommand(ctx, args.rigId, args.type);
    return null;
  },
});

// ---------------------------------------------------------------- agent (desktop)

export const claimPairing = mutation({
  args: { code: v.string(), token: v.string(), name: v.string(), platform: v.string(), cpu: v.optional(v.string()) },
  handler: async (ctx, args) => {
    checkSecret(args.token, "rig token");
    const code = args.code.trim().toUpperCase();
    const pairing = await ctx.db
      .query("pairings")
      .withIndex("by_code", (q) => q.eq("code", code))
      .unique();
    if (!pairing || pairing.rigId || pairing.expiresAt < Date.now()) {
      throw new ConvexError("That pairing code is wrong or expired. Make a new one on the dashboard.");
    }
    const rigId = await ctx.db.insert("rigs", {
      accountId: pairing.accountId,
      name: args.name.trim().slice(0, 40) || "My computer",
      tokenHash: await sha256(args.token),
      platform: args.platform.slice(0, 40),
      cpu: args.cpu?.slice(0, 120),
      createdAt: Date.now(),
    });
    await ctx.db.delete(pairing._id);
    return { rigId };
  },
});

/** Mining settings for this rig. The agent calls it at start and on "reconfigure". */
export const agentConfig = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const rig = await rigByToken(ctx, args.token);
    const account = await ctx.db.get(rig.accountId);
    if (!account?.payoutAddress) throw new ConvexError("No payout address set. Add one on the dashboard.");
    return { rigName: rig.name, payoutAddress: account.payoutAddress, pool: account.pool, threadsHint: account.threadsHint };
  },
});

const reportFields = {
  token: v.string(),
  state: v.union(v.literal("mining"), v.literal("starting"), v.literal("stopped"), v.literal("error")),
  minerVersion: v.optional(v.string()),
  algo: v.optional(v.string()),
  pool: v.optional(v.string()),
  hashrate10s: v.optional(v.number()),
  hashrate60s: v.optional(v.number()),
  hashrate15m: v.optional(v.number()),
  sharesGood: v.optional(v.number()),
  sharesTotal: v.optional(v.number()),
  difficulty: v.optional(v.number()),
  pingMs: v.optional(v.number()),
  uptimeSec: v.optional(v.number()),
  threads: v.optional(v.number()),
  hugePages: v.optional(v.boolean()),
  message: v.optional(v.string()),
};

const finite = (value: number | undefined) => (value !== undefined && Number.isFinite(value) && value >= 0 ? value : undefined);

/** Agent heartbeat (every ~10 s). Returns commands waiting for this rig. */
export const report = mutation({
  args: reportFields,
  handler: async (ctx, args) => {
    const rig = await rigByToken(ctx, args.token);
    const now = Date.now();
    const fields = {
      rigId: rig._id,
      accountId: rig.accountId,
      lastSeenAt: now,
      state: args.state,
      minerVersion: args.minerVersion?.slice(0, 40),
      algo: args.algo?.slice(0, 40),
      pool: args.pool?.slice(0, 120),
      hashrate10s: finite(args.hashrate10s),
      hashrate60s: finite(args.hashrate60s),
      hashrate15m: finite(args.hashrate15m),
      sharesGood: finite(args.sharesGood),
      sharesTotal: finite(args.sharesTotal),
      difficulty: finite(args.difficulty),
      pingMs: finite(args.pingMs),
      uptimeSec: finite(args.uptimeSec),
      threads: finite(args.threads),
      hugePages: args.hugePages,
      message: args.message?.slice(0, 300),
    };
    const status = await ctx.db
      .query("rigStatus")
      .withIndex("by_rigId", (q) => q.eq("rigId", rig._id))
      .unique();
    if (status) await ctx.db.replace(status._id, fields);
    else await ctx.db.insert("rigStatus", fields);

    const hashrate = fields.hashrate60s ?? fields.hashrate10s;
    if (args.state === "mining" && hashrate !== undefined) {
      const last = await ctx.db
        .query("rigSamples")
        .withIndex("by_rigId_and_at", (q) => q.eq("rigId", rig._id))
        .order("desc")
        .first();
      if (!last || now - last.at >= SAMPLE_EVERY_MS) {
        await ctx.db.insert("rigSamples", {
          rigId: rig._id,
          at: now,
          hashrate,
          sharesGood: fields.sharesGood ?? 0,
          sharesTotal: fields.sharesTotal ?? 0,
        });
      }
    }

    const commands = await ctx.db
      .query("rigCommands")
      .withIndex("by_rigId_and_status", (q) => q.eq("rigId", rig._id).eq("status", "pending"))
      .take(10);
    return commands.map((command) => ({ id: command._id, type: command.type }));
  },
});

export const ackCommand = mutation({
  args: { token: v.string(), commandId: v.id("rigCommands"), ok: v.boolean(), message: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const rig = await rigByToken(ctx, args.token);
    const command = await ctx.db.get(args.commandId);
    if (!command || command.rigId !== rig._id) throw new ConvexError("Command not found.");
    await ctx.db.patch(command._id, { status: args.ok ? "done" : "failed", doneAt: Date.now(), message: args.message?.slice(0, 300) });
    return null;
  },
});

/** The agent tells us it is shutting down so the dashboard shows "stopped" right away. */
export const goodbye = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const rig = await rigByToken(ctx, args.token);
    const status = await ctx.db
      .query("rigStatus")
      .withIndex("by_rigId", (q) => q.eq("rigId", rig._id))
      .unique();
    if (status) await ctx.db.patch(status._id, { state: "stopped", lastSeenAt: 0, hashrate10s: 0, hashrate60s: 0, message: "Agent closed" });
    return null;
  },
});

// ---------------------------------------------------------------- housekeeping

export const deleteSamples = internalMutation({
  args: { rigId: v.id("rigs") },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("rigSamples")
      .withIndex("by_rigId_and_at", (q) => q.eq("rigId", args.rigId))
      .take(500);
    for (const row of rows) await ctx.db.delete(row._id);
    if (rows.length === 500) await ctx.scheduler.runAfter(0, internal.mining.deleteSamples, { rigId: args.rigId });
    return null;
  },
});

/** Hourly: drop chart samples older than the retention window, and expired pairing codes. */
export const prune = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const old = await ctx.db
      .query("rigSamples")
      .withIndex("by_at", (q) => q.lt("at", now - SAMPLE_RETENTION_MS))
      .take(2000);
    for (const row of old) await ctx.db.delete(row._id);
    if (old.length === 2000) await ctx.scheduler.runAfter(0, internal.mining.prune, {});
    const expired = await ctx.db
      .query("pairings")
      .withIndex("by_expiresAt", (q) => q.lt("expiresAt", now))
      .take(500);
    for (const row of expired) await ctx.db.delete(row._id);
    return null;
  },
});
