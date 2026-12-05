export type WorkerStatus = "online" | "offline" | "paused" | "error" | "starting" | "unknown";

export type WorkerTelemetry = {
  workerId: string;
  name: string;
  status: WorkerStatus;
  updatedAt: number;
  source: string;
  hashrateHs?: number;
  hashrateBestHs?: number;
  uptimeSec?: number;
  tempC?: number;
  fanPercent?: number;
  powerW?: number;
  cpuPercent?: number;
  gpuPercent?: number;
  memUsedBytes?: number;
  diskUsedBytes?: number;
  networkConnected?: boolean;
  lastError?: string;
};

export type ShareOutcome = "accepted" | "rejected" | "stale";

export type ShareEvent = {
  workerId: string;
  pool: string;
  at: number;
  outcome: ShareOutcome;
  difficulty?: number;
  jobId?: string;
};

export type PoolSnapshot = {
  pool: string;
  stratumUrl: string;
  connected: boolean;
  workerCount?: number;
  sharesAccepted?: number;
  sharesRejected?: number;
  poolDifficulty?: number;
  poolFeePercent?: number;
  minimumPayout?: number;
  payoutCurrency?: string;
  lastPayoutAt?: number;
  lastPayoutAmount?: number;
  updatedAt: number;
};

export type MiningSession = {
  id: string;
  workerId: string;
  startedAt: number;
  endedAt?: number;
  algorithm: string;
  coin?: string;
  pool: string;
  walletAddressLabel?: string;
  avgHashrateHs?: number;
  sharesAccepted?: number;
  sharesRejected?: number;
  energyKwh?: number;
  estProfitUsd?: number;
};

export type ObservabilitySummary = {
  totalHashrateHs: number;
  workersOnline: number;
  workersTotal: number;
  sharesAccepted: number;
  sharesRejected: number;
  tempMaxC?: number;
  powerTotalW?: number;
  estProfitUsdPerDay?: number;
  updatedAt: number;
  source: string;
};

export type RemoteCommandType = "power_on" | "power_off" | "restart" | "set_pool" | "kill_switch" | "unknown";

export type RemoteCommand = {
  id: string;
  workerId: string;
  type: RemoteCommandType;
  requestedAt: number;
  requestedBy: string;
  status: "pending" | "sent" | "ack" | "failed";
  payload?: Record<string, unknown>;
};

export type AuditEvent = {
  id: string;
  at: number;
  actor: string;
  action: string;
  target?: string;
  result: "ok" | "denied" | "error";
};

export type AlertKind =
  | "offline"
  | "rejected_share_spike"
  | "temp_cap"
  | "power_cap"
  | "no_shares"
  | "low_payout"
  | "not_profitable"
  | "on_device_thermal"
  | "on_device_battery";

export type Alert = {
  id: string;
  kind: AlertKind;
  at: number;
  workerId?: string;
  message: string;
  severity: "info" | "warn" | "critical";
};

export type ProfitView = {
  incomeUsdPerDay: number;
  poolFeeUsdPerDay: number;
  electricityUsdPerDay: number;
  profitUsdPerDay: number;
  breakEvenElectricityUsdPerKwh?: number;
  profitable: boolean;
  label: "estimate_not_income";
  source: string;
};
