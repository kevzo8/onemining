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
} from "./index.js";

export class InMemoryDb implements OneMiningDb {
  private users = new Map<UserId, User>();
  private workers = new Map<string, Worker>();
  private pools = new Map<string, Pool>();
  private telemetry: Telemetry[] = [];
  private sessions = new Map<string, MiningSession>();
  private commands = new Map<string, RemoteCommand>();
  private audit: AuditEvent[] = [];
  private wallets = new Map<string, WalletExternal>();
  private telemetryListeners = new Map<WorkerId, Set<(t: Telemetry) => void>>();

  async getUser(id: UserId): Promise<User | null> {
    return this.users.get(id) ?? null;
  }

  putUser(user: User): void {
    this.users.set(user.id, user);
  }

  async listWorkers(ownerId: UserId): Promise<Worker[]> {
    return [...this.workers.values()].filter((w) => w.ownerId === ownerId);
  }

  async upsertWorker(worker: Worker): Promise<Worker> {
    this.workers.set(worker.id, worker);
    return worker;
  }

  async listPools(ownerId: UserId): Promise<Pool[]> {
    return [...this.pools.values()].filter((p) => p.ownerId === ownerId);
  }

  async upsertPool(pool: Pool): Promise<Pool> {
    this.pools.set(pool.id, pool);
    return pool;
  }

  async appendTelemetry(t: Telemetry): Promise<void> {
    this.telemetry.push(t);
    const listeners = this.telemetryListeners.get(t.workerId);
    if (listeners) for (const fn of listeners) fn(t);
  }

  async listTelemetry(workerId: WorkerId, since: number, limit: number): Promise<Page<Telemetry>> {
    const items = this.telemetry
      .filter((t) => t.workerId === workerId && t.at >= since)
      .sort((a, b) => a.at - b.at)
      .slice(0, Math.max(0, limit));
    return { items };
  }

  subscribeTelemetry(workerId: WorkerId, onData: (t: Telemetry) => void): Unsubscribe {
    let set = this.telemetryListeners.get(workerId);
    if (!set) {
      set = new Set();
      this.telemetryListeners.set(workerId, set);
    }
    set.add(onData);
    return () => {
      set!.delete(onData);
    };
  }

  async listSessions(ownerId: UserId): Promise<Page<MiningSession>> {
    return { items: [...this.sessions.values()].filter((s) => s.ownerId === ownerId) };
  }

  putSession(session: MiningSession): void {
    this.sessions.set(session.id, session);
  }

  async enqueueCommand(command: RemoteCommand): Promise<RemoteCommand> {
    this.commands.set(command.id, command);
    return command;
  }

  async listCommands(workerId: WorkerId, limit: number): Promise<RemoteCommand[]> {
    return [...this.commands.values()].filter((c) => c.workerId === workerId).slice(0, Math.max(0, limit));
  }

  async updateCommand(id: string, patch: Partial<RemoteCommand>): Promise<RemoteCommand> {
    const existing = this.commands.get(id);
    if (!existing) throw new Error("command not found");
    const updated = { ...existing, ...patch, id: existing.id };
    this.commands.set(id, updated);
    return updated;
  }

  async appendAudit(event: AuditEvent): Promise<void> {
    this.audit.push(event);
  }

  async listAudit(ownerId: UserId, limit: number): Promise<Page<AuditEvent>> {
    return { items: this.audit.filter((a) => a.actor === ownerId).slice(-Math.max(0, limit)) };
  }

  async listWalletsExternal(ownerId: UserId): Promise<WalletExternal[]> {
    return [...this.wallets.values()].filter((w) => w.ownerId === ownerId);
  }

  async addWalletExternal(wallet: WalletExternal): Promise<WalletExternal> {
    this.wallets.set(wallet.id, wallet);
    return wallet;
  }
}

export function createInMemoryDb(): OneMiningDb {
  return new InMemoryDb();
}
