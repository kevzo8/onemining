import { ImageResponse } from "next/og";

// The preview picture shown when a OneMining link is shared (Facebook, X, WhatsApp, Discord, Slack...).
export const alt = "OneMining: mine Monero on your own computer, with a live dashboard on your phone";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LOGO = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#13261c"/><stop offset="1" stop-color="#05090b"/></linearGradient><linearGradient id="gem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9ff8f"/><stop offset=".55" stop-color="#b9ff66"/><stop offset="1" stop-color="#5fe3b0"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#bg)"/><rect x=".75" y=".75" width="62.5" height="62.5" rx="14.25" fill="none" stroke="#b9ff66" stroke-opacity=".28" stroke-width="1.5"/><path d="M21 18h22l10 11-21 24-21-24z" fill="url(#gem)"/><path d="M11 29h42M21 18l6 11 5 24 5-24 6-11M27 29l5-11 5 11" fill="none" stroke="#06140d" stroke-opacity=".55" stroke-width="1.8" stroke-linejoin="round"/><path d="M50 9l1.4 3.6L55 14l-3.6 1.4L50 19l-1.4-3.6L45 14l3.6-1.4z" fill="#eaffc8"/></svg>`)}`;

export default function OpengraphImage() {
  const chips = ["Official XMRig, SHA-256 verified", "Pays to your own wallet", "Honest numbers, even losses"];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "radial-gradient(900px 500px at 85% 0%, rgba(185,255,102,.22), transparent 60%), radial-gradient(700px 500px at 0% 100%, rgba(124,247,192,.14), transparent 60%), #06080d",
          color: "#eef3f0",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} width={76} height={76} alt="" />
          <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: -1 }}>OneMining</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 74, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, display: "flex", flexWrap: "wrap" }}>
            <span>Mine Monero on your own computer.&nbsp;</span>
            <span style={{ color: "#b9ff66" }}>See every hash.</span>
          </div>
          <div style={{ fontSize: 30, color: "#a9bcc6" }}>A 10-minute guide, a live dashboard on your phone, and a calculator that tells the truth.</div>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {chips.map((chip) => (
            <div
              key={chip}
              style={{ display: "flex", fontSize: 21, padding: "10px 18px", whiteSpace: "nowrap", borderRadius: 999, border: "1px solid rgba(185,255,102,.35)", background: "rgba(185,255,102,.08)", color: "#d8f5b8" }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
