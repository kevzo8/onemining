export type OfficialMinerSource = {
  name: string;
  officialRepo: string;
  license: string;
  checksumFile: string;
  algorithm: string[];
  cpuOnly: boolean;
  notes: string;
};

export const OFFICIAL_MINER_SOURCES: OfficialMinerSource[] = [
  {
    name: "XMRig",
    officialRepo: "https://github.com/xmrig/xmrig/releases",
    license: "GPL-3.0",
    checksumFile: "SHA256SUMS",
    algorithm: ["RandomX"],
    cpuOnly: true,
    notes: "Official GitHub only; verify SHA-256 vs SHA256SUMS; AV false-positive; no silent elevation; huge-pages opt-in; donation default 1% exposed; NOT profitable; NOT on-device store app.",
  },
];

export function isOfficialMinerSource(name: string, url: string): boolean {
  const src = OFFICIAL_MINER_SOURCES.find((s) => s.name.toLowerCase() === name.toLowerCase());
  if (!src) return false;
  return url === src.officialRepo || url.startsWith(src.officialRepo + "/");
}

export type XmrigPoolConfig = {
  url: string;
  user: string;
  pass?: string;
  tls?: boolean;
};

export type XmrigConfig = {
  autosave: boolean;
  cpu: { enabled: boolean; "max-threads-hint": number };
  pools: XmrigPoolConfig[];
  userAgent?: string;
};

export type XmrigInput = {
  poolUrl: string;
  xmrAddress: string;
  workerName?: string;
  cpuMaxThreadsHint?: number;
  tls?: boolean;
};

export function buildXmrigConfig(input: XmrigInput): XmrigConfig {
  return {
    autosave: false,
    cpu: { enabled: true, "max-threads-hint": clampThreads(input.cpuMaxThreadsHint) },
    pools: [{ url: input.poolUrl, user: input.xmrAddress, pass: input.workerName ?? "x", tls: input.tls ?? true }],
    userAgent: "OneMining",
  };
}

export function buildXmrigCommand(input: XmrigInput): string[] {
  const args = ["xmrig", "-o", input.poolUrl, "-u", input.xmrAddress, "-p", input.workerName ?? "x", "--cpu-max-threads-hint", String(clampThreads(input.cpuMaxThreadsHint))];
  if (input.tls ?? true) args.push("--tls");
  return args;
}

export function clampThreads(hint?: number): number {
  if (hint === undefined || Number.isNaN(hint)) return 50;
  return Math.max(1, Math.min(100, Math.round(hint)));
}

export function sha256HexMatches(actualHex: string, expectedHex: string): boolean {
  const norm = (s: string) => s.trim().toLowerCase();
  return norm(actualHex) === norm(expectedHex) && /^[0-9a-f]{64}$/.test(norm(actualHex));
}

export const ONDEVICE_STORE_NOTE =
  "On-device mobile mining is NOT profitable + NOT store-shippable (Google Play bans on-device mining; Apple rejects; iOS can't). Separate non-store Android variant only; safe kit; not income.";

export const SAFE_KIT = [
  "official source only",
  "verify SHA-256 checksum",
  "no silent elevation / no hidden admin",
  "no hidden fees / upstream donation disclosed",
  "no secrets / keys / seeds logged",
  "no on-device iOS / no on-device mining in store app",
  "informed consent",
  "not profitable / not income / not investment advice",
  "thermal caps + kill switch + no background draining (on-device variant)",
  "beware viruses; no random unofficial miners",
];
