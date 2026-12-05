import { ShieldCheck, Wallet } from "lucide-react";

const WALLETS = [
  { name: "Monero GUI Wallet", who: "Official · desktop", url: "https://www.getmonero.org/downloads/", note: "Official Monero app. Verify download hashes." },
  { name: "Feather Wallet", who: "Open-source · desktop", url: "https://featherwallet.org", note: "Lightweight, beginner-friendly. Verify GPG." },
  { name: "Cake Wallet", who: "Non-custodial · mobile", url: "https://cakewallet.com", note: "iOS/Android/desktop. Monero-only variant: monero.com." },
  { name: "Monerujo", who: "Non-custodial · Android", url: "https://monerujo.app", note: "Monero-only. Verify." },
];

export function WalletHelp() {
  return (
    <section className="card" style={{ marginTop: "1.5rem" }} aria-label="Where do I get a Monero address">
      <h2 style={{ marginTop: 0 }}><Wallet size={20} className="ic" /> Where do I get a Monero address?</h2>
      <p className="muted">Simple version — you need a <strong>self-custody Monero wallet</strong>. You are not giving us a seed, a key, or your coins.</p>

      <ol className="stack" style={{ margin: ".5rem 0 1rem", paddingLeft: "1.2rem" }}>
        <li><strong>Install a verified wallet</strong> from an official source below. Check the real domain. Never install from ads or a link in a message.</li>
        <li><strong>Create a NEW wallet.</strong></li>
        <li><strong>Write your seed phrase on PAPER only.</strong> Never photo, cloud, screenshot, chat, or type it into this app.</li>
        <li><strong>Copy your receive address</strong> (Monero addresses start with <span className="kbd">4</span>; a subaddress is fine).</li>
        <li><strong>Paste ONLY the address</strong> above. Send a tiny test amount first.</li>
      </ol>

      <div className="grid grid-2">
        {WALLETS.map((w) => (
          <a key={w.name} className="card card-hover" href={w.url} target="_blank" rel="noreferrer noopener" style={{ color: "var(--text)" }}>
            <strong>{w.name}</strong>
            <div className="faint" style={{ fontSize: ".82rem" }}>{w.who}</div>
            <p className="muted" style={{ margin: ".3rem 0 0", fontSize: ".85rem" }}>{w.note}</p>
          </a>
        ))}
      </div>

      <p className="notice notice-danger" style={{ marginTop: "1rem", fontSize: ".85rem" }}>
        <ShieldCheck size={14} className="ic" /> <strong>Avoid scams:</strong> no unofficial apps, no "free money", no web wallet you don't control.
        <strong> MyMonero shut down (2026)</strong> — restore your seed in Cake Wallet. <strong>Exodus dropped Monero.</strong> We never ask for seeds/keys.
      </p>
      <p className="faint" style={{ fontSize: ".82rem", marginBottom: 0 }}>
        Hardware wallet (Ledger/Trezor) for serious savings, used through GUI/Feather/Cake. Also see <a href="/learn">Learn</a>.
      </p>
    </section>
  );
}
