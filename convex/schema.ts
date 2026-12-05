import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    email: v.optional(v.string()),
    mfaEnabled: v.optional(v.boolean()),
    createdAt: v.number(),
  }),

  workers: defineTable({
    ownerId: v.string(),
    name: v.string(),
    kind: v.union(v.literal("cpu"), v.literal("gpu"), v.literal("asic"), v.literal("mobile_ondevice"), v.literal("remote"), v.literal("unknown")),
    algorithm: v.optional(v.string()),
    poolId: v.optional(v.string()),
    walletAddressLabel: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  pools: defineTable({
    ownerId: v.string(),
    name: v.string(),
    stratumUrl: v.string(),
    coin: v.optional(v.string()),
    poolFeePercent: v.optional(v.number()),
    minimumPayout: v.optional(v.number()),
  }).index("by_owner", ["ownerId"]),

  telemetry: defineTable({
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
  }).index("by_worker_at", ["workerId", "at"]),

  sessions: defineTable({
    workerId: v.id("workers"),
    ownerId: v.string(),
    startedAt: v.number(),
    endedAt: v.optional(v.number()),
    algorithm: v.string(),
    pool: v.optional(v.string()),
    sharesAccepted: v.optional(v.number()),
    sharesRejected: v.optional(v.number()),
    energyKwh: v.optional(v.number()),
    estProfitUsd: v.optional(v.number()),
  }).index("by_owner", ["ownerId"]),

  commands: defineTable({
    workerId: v.id("workers"),
    requestedBy: v.string(),
    requestedAt: v.number(),
    type: v.union(
      v.literal("power_on"),
      v.literal("power_off"),
      v.literal("restart"),
      v.literal("set_pool"),
      v.literal("kill_switch"),
      v.literal("unknown")
    ),
    payload: v.optional(v.any()),
    status: v.union(v.literal("pending"), v.literal("sent"), v.literal("ack"), v.literal("failed")),
  }).index("by_worker", ["workerId"]),

  audit: defineTable({
    at: v.number(),
    actor: v.string(),
    action: v.string(),
    target: v.optional(v.string()),
    result: v.union(v.literal("ok"), v.literal("denied"), v.literal("error")),
  }).index("by_actor", ["actor"]),

  walletsExternal: defineTable({
    ownerId: v.string(),
    label: v.string(),
    address: v.string(),
    chain: v.string(),
  }).index("by_owner", ["ownerId"]),
  // ---- Live mining (desktop agent) -------------------------------------------------
  // An account is a secret key kept by the user (only its SHA-256 is stored), like a
  // password-less account number. Rigs authenticate with their own secret token.
  accounts: defineTable({
    keyHash: v.string(),
    payoutAddress: v.optional(v.string()),
    pool: v.string(),
    threadsHint: v.number(),
    createdAt: v.number(),
  }).index("by_keyHash", ["keyHash"]),

  pairings: defineTable({
    code: v.string(),
    accountId: v.id("accounts"),
    expiresAt: v.number(),
    rigId: v.optional(v.id("rigs")),
  })
    .index("by_code", ["code"])
    .index("by_accountId", ["accountId"])
    .index("by_expiresAt", ["expiresAt"]),

  rigs: defineTable({
    accountId: v.id("accounts"),
    name: v.string(),
    tokenHash: v.string(),
    platform: v.string(),
    cpu: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_accountId", ["accountId"])
    .index("by_tokenHash", ["tokenHash"]),

  // One document per rig, overwritten on every agent report (high churn kept out of `rigs`).
  rigStatus: defineTable({
    rigId: v.id("rigs"),
    accountId: v.id("accounts"),
    lastSeenAt: v.number(),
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
  })
    .index("by_rigId", ["rigId"])
    .index("by_accountId", ["accountId"]),

  // Sampled about once a minute for charts; pruned after a few days.
  rigSamples: defineTable({
    rigId: v.id("rigs"),
    at: v.number(),
    hashrate: v.number(),
    sharesGood: v.number(),
    sharesTotal: v.number(),
  })
    .index("by_rigId_and_at", ["rigId", "at"])
    .index("by_at", ["at"]),

  rigCommands: defineTable({
    rigId: v.id("rigs"),
    type: v.union(v.literal("stop"), v.literal("start"), v.literal("restart"), v.literal("reconfigure")),
    status: v.union(v.literal("pending"), v.literal("done"), v.literal("failed")),
    requestedAt: v.number(),
    doneAt: v.optional(v.number()),
    message: v.optional(v.string()),
  }).index("by_rigId_and_status", ["rigId", "status"]),
});
