export type UserId = string;
export type WorkerId = string;
export type SessionId = string;

export type User = { id: UserId; email?: string; mfaEnabled?: boolean; createdAt: number };

export type Worker = {
  id: WorkerId;
  ownerId: UserId;
  name: string;
  kind: "cpu" | "gpu" | "asic" | "mobile_ondevice" | "remote" | "unknown";
  algorithm?: string;
  poolId?: string;
  walletAddressLabel?: string;
  createdAt: number;
};

export type Pool = {
  id: string;
  ownerId: UserId;
  name: string;
  stratumUrl: string;
  coin?: string;
  poolFeePercent?: number;
  minimumPayout?: number;
};

export type Telemetry = {
  workerId: WorkerId;
  at: number;
  source: string;
  hashrateHs?: number;
  sharesAccepted?: number;
  sharesRejected?: number;
  tempC?: number;
  fanPercent?: number;
  powerW?: number;
  uptimeSec?: number;
  lastError?: string;
};

export type MiningSession = {
  id: SessionId;
  workerId: WorkerId;
  ownerId: UserId;
  startedAt: number;
  endedAt?: number;
  algorithm: string;
  pool?: string;
  sharesAccepted?: number;
  sharesRejected?: number;
  energyKwh?: number;
  estProfitUsd?: number;
};

export type RemoteCommand = {
  id: string;
  workerId: WorkerId;
  requestedBy: UserId;
  requestedAt: number;
  type: "power_on" | "power_off" | "restart" | "set_pool" | "kill_switch" | "unknown";
  payload?: Record<string, unknown>;
  status: "pending" | "sent" | "ack" | "failed";
};

export type AuditEvent = {
  id: string;
  at: number;
  actor: UserId;
  action: string;
  target?: string;
  result: "ok" | "denied" | "error";
};

export type WalletExternal = { id: string; ownerId: UserId; label: string; address: string; chain: string };

export type Page<T> = { items: T[]; nextCursor?: string };

export type Unsubscribe = () => void;

export interface OneMiningDb {
  getUser(id: UserId): Promise<User | null>;
  listWorkers(ownerId: UserId): Promise<Worker[]>;
  upsertWorker(worker: Worker): Promise<Worker>;
  listPools(ownerId: UserId): Promise<Pool[]>;
  upsertPool(pool: Pool): Promise<Pool>;
  appendTelemetry(telemetry: Telemetry): Promise<void>;
  listTelemetry(workerId: WorkerId, since: number, limit: number): Promise<Page<Telemetry>>;
  subscribeTelemetry(workerId: WorkerId, onData: (t: Telemetry) => void): Unsubscribe;
  listSessions(ownerId: UserId): Promise<Page<MiningSession>>;
  enqueueCommand(command: RemoteCommand): Promise<RemoteCommand>;
  listCommands(workerId: WorkerId, limit: number): Promise<RemoteCommand[]>;
  updateCommand(id: string, patch: Partial<RemoteCommand>): Promise<RemoteCommand>;
  appendAudit(event: AuditEvent): Promise<void>;
  listAudit(ownerId: UserId, limit: number): Promise<Page<AuditEvent>>;
  listWalletsExternal(ownerId: UserId): Promise<WalletExternal[]>;
  addWalletExternal(wallet: WalletExternal): Promise<WalletExternal>;
}

export type ConvexAdapterConfig = { convexUrl: string };
export type PostgresAdapterConfig = { connectionString: string; schema?: string };

export { InMemoryDb, createInMemoryDb } from "./in-memory.js";

export function createConvexAdapter(_config: ConvexAdapterConfig): OneMiningDb {
  throw new Error("Convex adapter not implemented in scaffold; wire Convex client behind OneMiningDb.");
}

export function createPostgresAdapter(_config: PostgresAdapterConfig): OneMiningDb {
  throw new Error("Postgres/Supabase adapter not implemented in scaffold; wire pg/supabase-js behind OneMiningDb.");
}
