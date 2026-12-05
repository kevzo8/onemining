#!/usr/bin/env node
// OneMining desktop agent.
//
//   node onemining-agent.mjs pair ABCD-2345 [--name "Office PC"]   link this computer to your dashboard
//   node onemining-agent.mjs start                                   mine and report to the dashboard
//   node onemining-agent.mjs status | unpair
//
// What it does, in order:
//   1. Downloads the official XMRig release from github.com/xmrig/xmrig (nothing else, nothing bundled).
//   2. Checks the archive's SHA-256 against the SHA256SUMS file published with that release.
//   3. Writes an XMRig config with your payout address, pool and CPU limit (from the dashboard).
//   4. Runs XMRig, reads its local stats API (127.0.0.1 only) and reports to your dashboard every 10 s.
//   5. Follows Stop / Start / Restart from the dashboard. Ctrl+C stops everything.
// It never asks for a seed phrase or private key, never turns off antivirus, never runs as admin by itself.

import { spawn, spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import os from "node:os";
import path from "node:path";
import { ConvexHttpClient } from "convex/browser";
import { anyApi } from "convex/server";

const api = anyApi;
const DEFAULT_URL = process.env.ONEMINING_CONVEX_URL || "https://animated-ocelot-497.convex.cloud";
const HOME = path.join(os.homedir(), ".onemining");
const AGENT_FILE = path.join(HOME, "agent.json");
const MINER_DIR = path.join(HOME, "xmrig");
const REPORT_EVERY_MS = 10_000;
const RELEASES = "https://api.github.com/repos/xmrig/xmrig/releases/latest";

// ------------------------------------------------------------------ output helpers

const tty = process.stdout.isTTY;
const paint = (code) => (text) => (tty ? `\x1b[${code}m${text}\x1b[0m` : String(text));
const dim = paint("2");
const green = paint("32");
const yellow = paint("33");
const red = paint("31");
const bold = paint("1");
const say = (...parts) => console.log(...parts);
/** A plain explanation of an XMRig network error line, for the console and the dashboard. */
function explainNetError(line, pool) {
  const host = String(pool).split(":")[0];
  if (/DNS error/i.test(line)) {
    return `Can't reach the pool: this network's DNS won't look up ${host}. Your router or internet provider may be blocking mining pools. Fix: set this computer's DNS to 1.1.1.1 or 8.8.8.8, or pick another pool in the dashboard.`;
  }
  if (/SSL|TLS/i.test(line)) return `Can't make a secure (TLS) connection to ${pool}. Check the pool address and port in the dashboard.`;
  if (/login error/i.test(line)) return `The pool ${host} rejected the login. Check your payout address in the dashboard.`;
  return `Can't connect to the pool ${pool}. Check your internet connection, or the pool address and port in the dashboard.`;
}

const fail = (message) => {
  console.error(red(`✖ ${message}`));
  process.exit(1);
};

function errorText(err) {
  if (err && typeof err === "object" && "data" in err && typeof err.data === "string") return err.data;
  return err instanceof Error ? err.message : String(err);
}

function formatHashrate(hs) {
  if (!hs) return "0 H/s";
  if (hs >= 1e6) return `${(hs / 1e6).toFixed(2)} MH/s`;
  if (hs >= 1e3) return `${(hs / 1e3).toFixed(2)} kH/s`;
  return `${hs.toFixed(0)} H/s`;
}

// How to run this agent again, in the way the user started it.
const SELF = path.basename(process.argv[1] || "onemining-agent.mjs");
const viaNpm = Boolean(process.env.npm_lifecycle_event);
const cmd = (args) => (viaNpm ? `npm run agent -- ${args}` : `node ${SELF} ${args}`);

// ------------------------------------------------------------------ args + state

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        out[arg.slice(2)] = next;
        i++;
      } else out[arg.slice(2)] = true;
    } else out._.push(arg);
  }
  return out;
}

function loadAgent() {
  if (!existsSync(AGENT_FILE)) return null;
  try {
    return JSON.parse(readFileSync(AGENT_FILE, "utf8"));
  } catch {
    return null;
  }
}

function saveAgent(data) {
  mkdirSync(HOME, { recursive: true });
  writeFileSync(AGENT_FILE, JSON.stringify(data, null, 2), { mode: 0o600 });
}

// ------------------------------------------------------------------ XMRig download + verify

function assetPattern() {
  const { platform, arch } = process;
  if (platform === "win32") return arch === "arm64" ? /-windows-arm64\.zip$/ : /-windows-x64\.zip$/;
  if (platform === "darwin") return arch === "arm64" ? /-macos-arm64\.tar\.gz$/ : /-macos-x64\.tar\.gz$/;
  if (platform === "linux" && arch === "x64") return /-linux-static-x64\.tar\.gz$/;
  if (platform === "freebsd" && arch === "x64") return /-freebsd-static-x64\.tar\.gz$/;
  return null;
}

function findBinary(dir) {
  const name = process.platform === "win32" ? "xmrig.exe" : "xmrig";
  if (!existsSync(dir)) return null;
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (entry === name && statSync(full).isFile()) return full;
    if (statSync(full).isDirectory()) {
      const nested = findBinary(full);
      if (nested) return nested;
    }
  }
  return null;
}

async function fetchOk(url, what) {
  const res = await fetch(url, { headers: { "User-Agent": "OneMining-Agent", Accept: "application/octet-stream, application/json" } });
  if (!res.ok) throw new Error(`Could not download ${what} (HTTP ${res.status}).`);
  return res;
}

function defenderHelp(dir) {
  say(yellow("\nYour antivirus may have removed or blocked the miner."));
  say("Miners are often flagged even when genuine. The archive was checked against the official SHA-256 list,");
  say("so if you trust it you can exclude this one folder yourself (we never change antivirus settings for you):");
  say(bold(`  ${dir}`));
  if (process.platform === "win32") {
    say(dim("Windows Security → Virus & threat protection → Manage settings → Exclusions → Add an exclusion → Folder"));
    say(dim(`or, in an Administrator PowerShell:  Add-MpPreference -ExclusionPath "${dir}"`));
  }
  say("Then run the same command again.\n");
}

async function ensureMiner() {
  const installed = findBinary(MINER_DIR);
  const marker = path.join(MINER_DIR, "installed.json");
  if (installed && existsSync(marker)) return { binary: installed, ...JSON.parse(readFileSync(marker, "utf8")) };

  const pattern = assetPattern();
  if (!pattern) fail(`No official XMRig build for ${process.platform}-${process.arch}.`);

  say(dim("Looking up the latest official XMRig release on GitHub…"));
  const release = await (await fetchOk(RELEASES, "the release list")).json();
  const asset = release.assets.find((a) => pattern.test(a.name));
  const sums = release.assets.find((a) => a.name === "SHA256SUMS");
  if (!asset || !sums) fail("The official release is missing the expected files. Try again later.");

  say(`Downloading ${bold(asset.name)} ${dim(`(${(asset.size / 1e6).toFixed(1)} MB, ${release.tag_name})`)}`);
  const [archive, sumsText] = await Promise.all([
    fetchOk(asset.browser_download_url, asset.name).then((r) => r.arrayBuffer()),
    fetchOk(sums.browser_download_url, "SHA256SUMS").then((r) => r.text()),
  ]);
  const bytes = Buffer.from(archive);
  const actual = createHash("sha256").update(bytes).digest("hex");
  const expected = sumsText
    .split(/\r?\n/)
    .map((line) => line.trim().match(/^([a-f0-9]{64})\s+\*?(.+)$/i))
    .find((m) => m && m[2].trim() === asset.name)?.[1]
    ?.toLowerCase();
  if (!expected) fail(`${asset.name} is not listed in SHA256SUMS. Not installing it.`);
  if (actual !== expected) fail(`Checksum mismatch for ${asset.name}. Expected ${expected}, got ${actual}. Not installing it.`);
  say(green(`✔ SHA-256 verified`) + dim(` ${actual}`));

  rmSync(MINER_DIR, { recursive: true, force: true });
  mkdirSync(MINER_DIR, { recursive: true });
  const archivePath = path.join(MINER_DIR, asset.name);
  writeFileSync(archivePath, bytes);
  // Windows 10+ ships bsdtar, which also extracts .zip.
  const tarBin = process.platform === "win32" ? path.join(process.env.SystemRoot || "C:\Windows", "System32", "tar.exe") : "tar";
  const tar = spawnSync(tarBin, ["-xf", archivePath, "-C", MINER_DIR], { stdio: "inherit" });
  if (tar.status !== 0 || !existsSync(archivePath)) {
    // On Windows this is almost always Defender quarantining the verified archive.
    defenderHelp(MINER_DIR);
    process.exit(1);
  }
  rmSync(archivePath, { force: true });

  const binary = findBinary(MINER_DIR);
  if (!binary) {
    defenderHelp(MINER_DIR);
    process.exit(1);
  }
  const info = { version: release.tag_name, asset: asset.name, sha256: actual, installedAt: new Date().toISOString() };
  writeFileSync(marker, JSON.stringify(info, null, 2));
  say(green(`✔ XMRig ${release.tag_name} ready`) + dim(` ${binary}`));
  return { binary, ...info };
}

// ------------------------------------------------------------------ XMRig process

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

class Miner {
  constructor(binary) {
    this.binary = binary;
    this.child = null;
    this.apiPort = 0;
    this.apiToken = randomBytes(18).toString("base64url");
    this.configPath = path.join(MINER_DIR, "onemining-config.json");
    this.lastLines = [];
    this.wanted = false;
    this.restarts = [];
    this.onExit = null;
  }

  async writeConfig(settings) {
    this.apiPort = await freePort();
    const config = {
      autosave: false,
      background: false,
      colors: false,
      "donate-level": 1, // XMRig's built-in developer donation (1% of time). Shown to the user.
      "print-time": 60,
      http: { enabled: true, host: "127.0.0.1", port: this.apiPort, "access-token": this.apiToken, restricted: true },
      cpu: { enabled: true, "huge-pages": true, "max-threads-hint": settings.threadsHint, priority: 1 },
      opencl: { enabled: false },
      cuda: { enabled: false },
      pools: [
        {
          url: settings.pool,
          // Monero's own algorithm only. Algo-switching pools (MoneroOcean) then always send Monero
          // jobs, so hashrate stays comparable and you're mining what the dashboard says.
          algo: "rx/0",
          user: settings.payoutAddress,
          pass: settings.rigName.replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 32) || "onemining",
          tls: settings.pool.endsWith(":443") || settings.pool.endsWith(":9000"),
          keepalive: true,
        },
      ],
    };
    writeFileSync(this.configPath, JSON.stringify(config, null, 2));
  }

  get running() {
    return Boolean(this.child && this.child.exitCode === null);
  }

  start() {
    if (this.running) return;
    this.wanted = true;
    this.startedAt = Date.now();
    const child = spawn(this.binary, ["--config", this.configPath], { cwd: path.dirname(this.binary), stdio: ["ignore", "pipe", "pipe"] });
    this.child = child;
    const onData = (chunk) => {
      for (const line of chunk.toString().split(/\r?\n/)) {
        if (!line.trim()) continue;
        this.lastLines = [...this.lastLines.slice(-19), line];
        say(dim(`  xmrig │ ${line.replace(/^\[[^\]]+\]\s*/, "")}`));
        // Remember pool connection problems; clear them once the pool sends work.
        // Success lines first: "use pool … TLSv1.3" mentions TLS but means connected.
        if (/new job|accepted|use pool/i.test(line)) {
          this.netError = null;
        } else if (/\bnet\b.*(DNS error|connect error|read error|connection refused|timed out|SSL error|TLS error|login error)/i.test(line)) {
          this.netError = { at: Date.now(), line };
        }
      }
    };
    child.stdout.on("data", onData);
    child.stderr.on("data", onData);
    child.on("error", (err) => {
      this.lastError = err.code === "ENOENT" || err.code === "EPERM" || err.code === "EACCES" ? "blocked" : err.message;
    });
    child.on("exit", (code) => {
      if (this.child === child) this.child = null;
      this.onExit?.(code);
    });
  }

  stop() {
    this.wanted = false;
    const child = this.child;
    if (!child) return Promise.resolve();
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        child.kill("SIGKILL");
        resolve();
      }, 5000);
      child.once("exit", () => {
        clearTimeout(timer);
        resolve();
      });
      child.kill("SIGTERM");
    });
  }

  async stats() {
    if (!this.running) return null;
    const headers = { Authorization: `Bearer ${this.apiToken}` };
    const base = `http://127.0.0.1:${this.apiPort}`;
    try {
      const [summary, backends] = await Promise.all([
        fetch(`${base}/2/summary`, { headers, signal: AbortSignal.timeout(3000) }).then((r) => (r.ok ? r.json() : null)),
        fetch(`${base}/2/backends`, { headers, signal: AbortSignal.timeout(3000) }).then((r) => (r.ok ? r.json() : null)),
      ]);
      return { summary, backends };
    } catch {
      return null; // API not up yet
    }
  }
}

// ------------------------------------------------------------------ commands

async function pair(args) {
  const code = String(args._[1] || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) fail(`Usage: ${cmd("pair ABCD-2345")}   (get the code from the dashboard → Add a rig)`);
  const url = typeof args.url === "string" ? args.url : DEFAULT_URL;
  const client = new ConvexHttpClient(url);
  const token = randomBytes(32).toString("base64url");
  const name = typeof args.name === "string" ? args.name : os.hostname();
  try {
    const { rigId } = await client.mutation(api.mining.claimPairing, {
      code,
      token,
      name,
      platform: `${os.platform()}-${os.arch()}`,
      cpu: os.cpus()[0]?.model?.trim(),
    });
    saveAgent({ convexUrl: url, token, rigId, name, pairedAt: new Date().toISOString() });
    say(green(`✔ Linked "${name}" to your dashboard.`));
    say(`Start mining with:  ${bold(cmd("start"))}`);
  } catch (err) {
    fail(errorText(err));
  }
}

async function start() {
  const agent = loadAgent();
  if (!agent) fail(`This computer isn't linked yet. On the dashboard click “Add a rig”, then run: ${cmd("pair CODE")}`);
  const client = new ConvexHttpClient(agent.convexUrl);

  let settings;
  try {
    settings = await client.query(api.mining.agentConfig, { token: agent.token });
  } catch (err) {
    fail(errorText(err));
  }

  say(bold(`\nOneMining agent · ${settings.rigName}`));
  say(dim("Mining uses your CPU and electricity and makes heat. Home CPU mining usually earns less than the power it costs."));
  say(dim("XMRig keeps a 1% developer donation (its default). Ctrl+C stops mining.\n"));

  const installed = await ensureMiner();
  const miner = new Miner(installed.binary);
  await miner.writeConfig(settings);
  say(`Pool ${bold(settings.pool)} · CPU limit ${bold(`${settings.threadsHint}%`)} · payout ${bold(`${settings.payoutAddress.slice(0, 6)}…${settings.payoutAddress.slice(-6)}`)}\n`);

  let state = "starting";
  let message;
  miner.onExit = (code) => {
    if (!miner.wanted) return;
    if (miner.lastError === "blocked" || !existsSync(installed.binary)) {
      state = "error";
      message = "The miner was blocked or removed by antivirus. See the agent window.";
      defenderHelp(path.dirname(installed.binary));
      return;
    }
    const tail = miner.lastLines.slice(-3).join(" · ");
    miner.restarts = [...miner.restarts.filter((t) => Date.now() - t < 10 * 60_000), Date.now()];
    if (miner.restarts.length > 5) {
      state = "error";
      message = `XMRig keeps exiting (code ${code}). ${tail}`.slice(0, 300);
      miner.wanted = false;
      say(red(`✖ ${message}`));
      return;
    }
    say(yellow(`XMRig exited (code ${code}); restarting in 5 s…`));
    state = "starting";
    setTimeout(() => miner.wanted && miner.start(), 5000);
  };
  miner.start();

  let lastLog = 0;
  const tick = async () => {
    const stats = await miner.stats();
    const s = stats?.summary;
    if (miner.running && s) state = s.paused ? "stopped" : "mining";
    else if (!miner.wanted && state !== "error") state = "stopped";
    // Running but can't reach the pool: say so instead of "mining 0 H/s". XMRig keeps retrying,
    // so this clears by itself once the pool is reachable.
    let netProblem;
    if (state === "mining" && miner.netError && Date.now() - miner.netError.at < 45_000) {
      state = "starting";
      netProblem = explainNetError(miner.netError.line, settings.pool);
      if (netProblem !== miner.lastNetHint) {
        miner.lastNetHint = netProblem;
        say(yellow(`⚠ ${netProblem}`));
      }
    } else if (!miner.netError) {
      miner.lastNetHint = undefined;
    }
    const total = s?.hashrate?.total ?? [];
    const cpuBackend = Array.isArray(stats?.backends) ? stats.backends.find((b) => b.type === "cpu") : null;
    const hugePages = Array.isArray(s?.hugepages) ? s.hugepages[0] > 0 && s.hugepages[0] === s.hugepages[1] : typeof s?.hugepages === "boolean" ? s.hugepages : undefined;
    const report = {
      token: agent.token,
      state,
      minerVersion: s?.version ?? installed.version,
      algo: s?.algo ?? undefined,
      pool: s?.connection?.pool || settings.pool,
      hashrate10s: total[0] ?? undefined,
      hashrate60s: total[1] ?? undefined,
      hashrate15m: total[2] ?? undefined,
      sharesGood: s?.results?.shares_good ?? undefined,
      sharesTotal: s?.results?.shares_total ?? undefined,
      difficulty: s?.results?.diff_current ?? undefined,
      pingMs: s?.connection?.ping ?? undefined,
      uptimeSec: s?.uptime ?? undefined,
      threads: Array.isArray(cpuBackend?.threads) ? cpuBackend.threads.length : undefined,
      hugePages,
      message: state === "error" ? message : netProblem,
    };
    for (const key of Object.keys(report)) if (report[key] === null || report[key] === undefined) delete report[key];

    let commands = [];
    try {
      commands = await client.mutation(api.mining.report, report);
    } catch (err) {
      say(yellow(`Could not reach the dashboard: ${errorText(err)}`));
    }

    if (state === "mining" && Date.now() - lastLog > 60_000) {
      lastLog = Date.now();
      say(green(`● mining ${formatHashrate(total[1] ?? total[0])}`) + dim(` · shares ${report.sharesGood ?? 0}/${report.sharesTotal ?? 0} accepted · ${report.threads ?? "?"} threads`));
    }

    for (const command of commands) {
      let ok = true;
      let note;
      try {
        if (command.type === "stop") {
          await miner.stop();
          state = "stopped";
          say(yellow("■ Stopped from the dashboard."));
        } else if (command.type === "start") {
          state = "starting";
          message = undefined;
          miner.restarts = [];
          miner.start();
          say(green("▶ Started from the dashboard."));
        } else if (command.type === "restart" || command.type === "reconfigure") {
          if (command.type === "reconfigure") {
            settings = await client.query(api.mining.agentConfig, { token: agent.token });
            say(`New settings: pool ${settings.pool}, CPU limit ${settings.threadsHint}%`);
          }
          const wasRunning = miner.wanted || command.type === "restart";
          await miner.stop();
          await miner.writeConfig(settings);
          if (wasRunning) {
            state = "starting";
            miner.restarts = [];
            miner.start();
          }
          say(green(`↻ ${command.type === "restart" ? "Restarted" : "Applied new settings"}.`));
        }
      } catch (err) {
        ok = false;
        note = errorText(err);
      }
      await client.mutation(api.mining.ackCommand, { token: agent.token, commandId: command.id, ok, message: note }).catch(() => undefined);
    }
  };

  const timer = setInterval(() => void tick(), REPORT_EVERY_MS);
  setTimeout(() => void tick(), 3000);

  let closing = false;
  const shutdown = async () => {
    if (closing) return;
    closing = true;
    clearInterval(timer);
    say(yellow("\nStopping…"));
    await miner.stop();
    await client.mutation(api.mining.goodbye, { token: agent.token }).catch(() => undefined);
    say("Stopped. Nothing is mining now.");
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

function status() {
  const agent = loadAgent();
  const marker = path.join(MINER_DIR, "installed.json");
  say(agent ? `Linked as "${agent.name}" (${agent.convexUrl})` : `Not linked. Run: ${cmd("pair CODE")}`);
  say(existsSync(marker) ? `Miner: ${readFileSync(marker, "utf8")}` : "Miner: not downloaded yet (happens on first start)");
}

function unpair() {
  rmSync(AGENT_FILE, { force: true });
  say("This computer is no longer linked. Remove it from the dashboard too.");
}

const args = parseArgs(process.argv.slice(2));
const command = args._[0];
if (command === "pair") await pair(args);
else if (command === "start") await start();
else if (command === "status") status();
else if (command === "unpair") unpair();
else if (command === "install") {
  await ensureMiner();
} else {
  say(`OneMining agent

  pair CODE [--name "My PC"]   link this computer (code from the dashboard)
  start                        download/verify XMRig if needed, mine, report to the dashboard
  install                      only download and verify XMRig
  status                       show link and miner info
  unpair                       unlink this computer`);
}
