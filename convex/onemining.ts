import { query, mutation } from "./_generated/server.js";
import { v } from "convex/values";

const workerKind = v.union(v.literal("cpu"), v.literal("gpu"), v.literal("asic"), v.literal("mobile_ondevice"), v.literal("remote"), v.literal("unknown"));
const commandType = v.union(v.literal("power_on"), v.literal("power_off"), v.literal("restart"), v.literal("set_pool"), v.literal("kill_switch"), v.literal("unknown"));
const commandStatus = v.union(v.literal("pending"), v.literal("sent"), v.literal("ack"), v.literal("failed"));
const auditResult = v.union(v.literal("ok"), v.literal("denied"), v.literal("error"));

type AuthCtx = { auth: { getUserIdentity: () => Promise<{ tokenIdentifier: string } | null> } };

async function ownerToken(ctx: AuthCtx): Promise<string> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("not authenticated");
  return identity.tokenIdentifier;
}

export const listWorkers = query({
  args: {},
  handler: async (ctx) => {
    const owner = await ownerToken(ctx);
    return await ctx.db.query("workers").withIndex("by_owner", (q) => q.eq("ownerId", owner)).take(100);
  },
});

export const upsertWorker = mutation({
  args: { name: v.string(), kind: workerKind, algorithm: v.optional(v.string()), poolId: v.optional(v.string()), walletAddressLabel: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const owner = await ownerToken(ctx);
    return await ctx.db.insert("workers", { ownerId: owner, name: args.name, kind: args.kind, algorithm: args.algorithm, poolId: args.poolId, walletAddressLabel: args.walletAddressLabel, createdAt: Date.now() });
  },
});

export const appendTelemetry = mutation({
  args: {
    workerId: v.id("workers"),
    at: v.number(),
    source: v.string(),
    hashrateHs: v.optional(v.number()),
    sharesAccepted: v.optional(v.number()),
    sharesRejected: v.optional(v.number()),
    tempC: v.optional(v.number()),
    fanPercent: v.optional(v.number()),
    powerW: v.optional(v.number()),
    uptimeSec: v.optional(v.number()),
    lastError: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ownerToken(ctx);
    await ctx.db.insert("telemetry", args);
    return null;
  },
});

export const listTelemetry = query({
  args: { workerId: v.id("workers"), since: v.number(), limit: v.number() },
  handler: async (ctx, args) => {
    await ownerToken(ctx);
    const limit = Math.max(0, Math.min(500, Math.round(args.limit)));
    return await ctx.db.query("telemetry").withIndex("by_worker_at", (q) => q.eq("workerId", args.workerId).gte("at", args.since)).order("asc").take(limit);
  },
});

export const enqueueCommand = mutation({
  args: { workerId: v.id("workers"), type: commandType, payload: v.optional(v.any()) },
  handler: async (ctx, args) => {
    const owner = await ownerToken(ctx);
    return await ctx.db.insert("commands", { workerId: args.workerId, requestedBy: owner, requestedAt: Date.now(), type: args.type, payload: args.payload ?? null, status: "pending" as const });
  },
});

export const listCommands = query({
  args: { workerId: v.id("workers"), limit: v.number() },
  handler: async (ctx, args) => {
    await ownerToken(ctx);
    return await ctx.db.query("commands").withIndex("by_worker", (q) => q.eq("workerId", args.workerId)).take(Math.max(0, Math.min(500, Math.round(args.limit))));
  },
});

export const updateCommand = mutation({
  args: { id: v.id("commands"), status: commandStatus },
  handler: async (ctx, args) => {
    await ownerToken(ctx);
    await ctx.db.patch(args.id, { status: args.status });
    return await ctx.db.get(args.id);
  },
});

export const appendAudit = mutation({
  args: { at: v.number(), action: v.string(), target: v.optional(v.string()), result: auditResult },
  handler: async (ctx, args) => {
    const owner = await ownerToken(ctx);
    await ctx.db.insert("audit", { at: args.at, actor: owner, action: args.action, target: args.target, result: args.result });
    return null;
  },
});

export const listAudit = query({
  args: { limit: v.number() },
  handler: async (ctx, args) => {
    const owner = await ownerToken(ctx);
    return await ctx.db.query("audit").withIndex("by_actor", (q) => q.eq("actor", owner)).take(Math.max(0, Math.min(500, Math.round(args.limit))));
  },
});

export const listWalletsExternal = query({
  args: {},
  handler: async (ctx) => {
    const owner = await ownerToken(ctx);
    return await ctx.db.query("walletsExternal").withIndex("by_owner", (q) => q.eq("ownerId", owner)).take(100);
  },
});

export const addWalletExternal = mutation({
  args: { label: v.string(), address: v.string(), chain: v.string() },
  handler: async (ctx, args) => {
    const owner = await ownerToken(ctx);
    return await ctx.db.insert("walletsExternal", { ownerId: owner, label: args.label, address: args.address, chain: args.chain });
  },
});
