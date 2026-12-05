"use client";

import { useMemo, useState } from "react";
import { buildXmrigCommand, buildXmrigConfig, OFFICIAL_MINER_SOURCES, SAFE_KIT } from "@onemining/mining-engine";
import { Download, Power } from "lucide-react";

const src = OFFICIAL_MINER_SOURCES[0];

function download(name: string, contents: string, type = "text/plain") {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function MiningKit() {
  const [poolUrl, setPoolUrl] = useState("pool.supportxmr.com:443");
  const [xmrAddress, setXmrAddress] = useState("");
  const [workerName, setWorkerName] = useState("onemining");
  const [tls, setTls] = useState(true);
  const [cpuMaxThreadsHint, setCpuMaxThreadsHint] = useState(50);
  const [consent, setConsent] = useState(false);

  const input = useMemo(() => ({ poolUrl, xmrAddress, workerName, tls, cpuMaxThreadsHint }), [poolUrl, xmrAddress, workerName, tls, cpuMaxThreadsHint]);
  const configJson = useMemo(() => JSON.stringify(buildXmrigConfig(input), null, 2), [input]);
  const command = useMemo(() => buildXmrigCommand(input).join(" "), [input]);

  const ready = consent && xmrAddress.trim().length > 0;

  const startWin = `@echo off\r\nxmrig.exe -c xmrig.json\r\npause\r\n`;
  const startSh = `#!/bin/sh\nxmrig -c xmrig.json\n`;
  const stopWin = `@echo off\r\ntaskkill /IM xmrig.exe /F\r\n`;
  const stopSh = `#!/bin/sh\npkill xmrig || killall xmrig\n`;

  function downloadKit() {
    download("xmrig.json", configJson, "application/json");
    download("start-mining.bat", startWin);
    download("start-mining.sh", startSh, "text/x-shellscript");
    download("stop-mining.bat", stopWin);
    download("stop-mining.sh", stopSh, "text/x-shellscript");
  }

  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <div className="field">
        <label>1. Your Monero payout address <span className="faint">(self-custody; never a seed)</span></label>
        <input className="input mono" value={xmrAddress} onChange={(e) => setXmrAddress(e.target.value)} placeholder="4... (95-char Monero address)" />
      </div>

      <details style={{ marginBottom: ".9rem" }}>
        <summary className="muted" style={{ cursor: "pointer" }}>Options (pool, worker, threads, TLS) — sensible defaults</summary>
        <div style={{ marginTop: ".6rem" }}>
          <div className="field"><label>Pool</label><input className="input mono" value={poolUrl} onChange={(e) => setPoolUrl(e.target.value)} /></div>
          <div className="field"><label>Worker name</label><input className="input mono" value={workerName} onChange={(e) => setWorkerName(e.target.value)} /></div>
          <div className="field"><label>CPU max threads % — {cpuMaxThreadsHint}</label><input className="range" type="range" min={1} max={100} value={cpuMaxThreadsHint} onChange={(e) => setCpuMaxThreadsHint(Number(e.target.value))} /></div>
          <label className="checkbox"><input type="checkbox" checked={tls} onChange={(e) => setTls(e.target.checked)} /><span>Use TLS to pool</span></label>
        </div>
      </details>

      <label className="checkbox" style={{ marginBottom: "1rem" }}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>2. I understand mining uses my CPU + electricity, can produce heat, <strong>is not profitable</strong>, isn't investment advice, uses my own verified wallet + pool + miner, has upstream fees, and I verify the official source + SHA-256 + my own antivirus. Nothing is auto-executed.</span>
      </label>

      <button className="btn btn-primary" type="button" disabled={!ready} onClick={downloadKit} style={{ width: "100%" }}>
        <Download size={17} className="ic" /> 3. Download ready-to-run kit
      </button>

      {!ready && <p className="faint" style={{ fontSize: ".82rem", marginTop: ".5rem" }}>Enter your address + consent to enable.</p>}

      {ready && (
        <details style={{ marginTop: ".9rem" }}>
          <summary className="muted" style={{ cursor: "pointer" }}>Preview config + command</summary>
          <pre className="code" style={{ marginTop: ".6rem" }}>{configJson}</pre>
          <pre className="code" style={{ marginTop: ".6rem" }}>{command}</pre>
        </details>
      )}

      <p className="muted" style={{ fontSize: ".85rem", marginTop: "1rem", marginBottom: 0 }}>
        <Power size={13} className="ic" /> Kill switch in <span className="kbd">stop-mining.*</span> / Ctrl+C. Stop anytime. Nothing is auto-downloaded or auto-run by this app.
      </p>
    </div>
  );
}

export { src, SAFE_KIT };
