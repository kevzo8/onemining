import { ConvexClient } from "convex/browser";
import { api } from "../../../convex/_generated/api.js";
import type {
  AuditEvent,
  MiningSession,
  OneMiningDb,
  Page,
  Pool,
  RemoteCommand,
  Telemetry,
  Unsubscribe,
  User,
  UserId,
  WalletExternal,
  Worker,
  WorkerId,
} from "@onemining/db";

export type ConvexAdapterConfig = { convexUrl: string };

function notImplemented(name: string): never {
  throw new Error(`Convex adapter: ${name} not implemented in scaffold`);
}

function str(v: unknown): string {
  return typeof v === "string" ? v : String(v ?? "");
}

export function createConvexAdapter(config: ConvexAdapterConfig): OneMiningDb {
  const client = new ConvexClient(config.convexUrl);

  const db: OneMiningDb = {
    async getUser(_id: UserId): Promise<User | null> {
      return notImplemented("getUser");
    },

    async listWorkers(_ownerId: UserId): Promise<Worker[]> {
      const rows = (await client.query(api.onemining.listWorkers, {})) as Array<Record<string, unknown>>;
      return rows.map(mapWorker);
    },

    async upsertWorker(worker: Worker): Promise<Worker> {
      await client.mutation(api.onemining.upsertWorker, {
        name: worker.name,
        kind: worker.kind,
        algorithm: worker.algorithm ?? undefined,
        poolId: worker.poolId ?? undefined,
        walletAddressLabel: worker.walletAddressLabel ?? undefined,
      });
      return worker;
    },

    async listPools(_ownerId: UserId): Promise<Pool[]> {
      return notImplemented("listPools");
    },

    async upsertPool(_pool: Pool): Promise<Pool> {
      return notImplemented("upsertPool");
    },

    async appendTelemetry(t: Telemetry): Promise<void> {
      await client.mutation(api.onemining.appendTelemetry, {
        workerId: t.workerId as never,
        at: t.at,
        source: t.source,
        hashrateHs: t.hashrateHs,
        sharesAccepted: t.sharesAccepted,
        sharesRejected: t.sharesRejected,
        tempC: t.tempC,
        fanPercent: t.fanPercent,
        powerW: t.powerW,
        uptimeSec: t.uptimeSec,
        lastError: t.lastError,
      });
    },

    async listTelemetry(workerId: WorkerId, since: number, limit: number): Promise<Page<Telemetry>> {
      const items = (await client.query(api.onemining.listTelemetry, { workerId: workerId as never, since, limit })) as Array<Record<string, unknown>>;
      return { items: items.map(mapTelemetry) };
    },

    subscribeTelemetry(workerId: WorkerId, onData: (t: Telemetry) => void): Unsubscribe {
      const unsub = client.onUpdate(
        api.onemining.listTelemetry,
        { workerId: workerId as never, since: 0, limit: 1 },
        (items) => {
          const arr = items as Array<Record<string, unknown>>;
          if (arr.length > 0) onData(mapTelemetry(arr[arr.length - 1]));
        }
      );
      return () => unsub();
    },

    async listSessions(_ownerId: UserId): Promise<Page<MiningSession>> {
      return notImplemented("listSessions");
    },

    async enqueueCommand(command: RemoteCommand): Promise<RemoteCommand> {
      const id = await client.mutation(api.onemining.enqueueCommand, { workerId: command.workerId as never, type: command.type, payload: command.payload ?? undefined });
      return { ...command, id: str(id), status: "pending" };
    },

    async listCommands(workerId: WorkerId, limit: number): Promise<RemoteCommand[]> {
      const rows = (await client.query(api.onemining.listCommands, { workerId: workerId as never, limit })) as Array<Record<string, unknown>>;
      return rows.map(mapCommand);
    },

    async updateCommand(id: string, patch: Partial<RemoteCommand>): Promise<RemoteCommand> {
      if (patch.status) {
        const row = (await client.mutation(api.onemining.updateCommand, { id: id as never, status: patch.status })) as Record<string, unknown> | null;
        if (row) return mapCommand(row);
      }
      return notImplemented("updateCommand:unsupported-patch");
    },

    async appendAudit(event: AuditEvent): Promise<void> {
      await client.mutation(api.onemining.appendAudit, { at: event.at, action: event.action, target: event.target ?? undefined, result: event.result });
    },

    async listAudit(_ownerId: UserId, limit: number): Promise<Page<AuditEvent>> {
      const rows = (await client.query(api.onemining.listAudit, { limit })) as Array<Record<string, unknown>>;
      return { items: rows.map(mapAudit) };
    },

    async listWalletsExternal(_ownerId: UserId): Promise<WalletExternal[]> {
      const rows = (await client.query(api.onemining.listWalletsExternal, {})) as Array<Record<string, unknown>>;
      return rows.map(mapWallet);
    },

    async addWalletExternal(wallet: WalletExternal): Promise<WalletExternal> {
      await client.mutation(api.onemining.addWalletExternal, { label: wallet.label, address: wallet.address, chain: wallet.chain });
      return wallet;
    },
  };

  return db;
}

function mapWorker(r: Record<string, unknown>): Worker {
  return {
    id: str(r._id ?? r.id),
    ownerId: str(r.ownerId),
    name: str(r.name),
    kind: (r.kind as Worker["kind"]) ?? "unknown",
    algorithm: r.algorithm ? str(r.algorithm) : undefined,
    poolId: r.poolId ? str(r.poolId) : undefined,
    walletAddressLabel: r.walletAddressLabel ? str(r.walletAddressLabel) : undefined,
    createdAt: typeof r.createdAt === "number" ? r.createdAt : 0,
  };
}

function mapTelemetry(r: Record<string, unknown>): Telemetry {
  return {
    workerId: str(r.workerId),
    at: typeof r.at === "number" ? r.at : 0,
    source: str(r.source),
    hashrateHs: typeof r.hashrateHs === "number" ? r.hashrateHs : undefined,
    sharesAccepted: typeof r.sharesAccepted === "number" ? r.sharesAccepted : undefined,
    sharesRejected: typeof r.sharesRejected === "number" ? r.sharesRejected : undefined,
    tempC: typeof r.tempC === "number" ? r.tempC : undefined,
    fanPercent: typeof r.fanPercent === "number" ? r.fanPercent : undefined,
    powerW: typeof r.powerW === "number" ? r.powerW : undefined,
    uptimeSec: typeof r.uptimeSec === "number" ? r.uptimeSec : undefined,
    lastError: r.lastError ? str(r.lastError) : undefined,
  };
}

function mapCommand(r: Record<string, unknown>): RemoteCommand {
  return {
    id: str(r._id ?? r.id),
    workerId: str(r.workerId),
    requestedBy: str(r.requestedBy),
    requestedAt: typeof r.requestedAt === "number" ? r.requestedAt : 0,
    type: (r.type as RemoteCommand["type"]) ?? "unknown",
    payload: (r.payload as Record<string, unknown> | null | undefined) ?? undefined,
    status: (r.status as RemoteCommand["status"]) ?? "pending",
  };
}

function mapAudit(r: Record<string, unknown>): AuditEvent {
  return {
    id: str(r._id ?? r.id),
    at: typeof r.at === "number" ? r.at : 0,
    actor: str(r.actor),
    action: str(r.action),
    target: r.target ? str(r.target) : undefined,
    result: (r.result as AuditEvent["result"]) ?? "ok",
  };
}

function mapWallet(r: Record<string, unknown>): WalletExternal {
  return { id: str(r._id ?? r.id), ownerId: str(r.ownerId), label: str(r.label), address: str(r.address), chain: str(r.chain) };
}
