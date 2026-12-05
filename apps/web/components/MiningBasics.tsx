import type { ReactNode } from "react";
import { Cpu, Gauge, Gift, Globe2, Plug, Receipt, Users, Zap } from "lucide-react";
import { formatHashrate } from "../lib/network";

// "Mining for beginners": a plain-English walk through every calculator field, with a worked
// example that uses the same live numbers and formulas as the calculator above it.

type Live = { hashrateHs: number; blockRewardXmr: number; blockTimeSec: number; priceUsd: number | null } | null;

// The example matches the calculator's "Laptop" preset and its default settings.
const EX = { hs: 2400, watts: 65, kwhPrice: 0.07, poolFee: 0.6 };

const money = (n: number, d = 3) => (n < 0 ? `−$${(-n).toFixed(d)}` : `$${n.toFixed(d)}`);
const big = (n: number) => Math.round(n).toLocaleString("en-US");

function Term({ id, icon, title, plain, analogy, calc }: { id: string; icon: ReactNode; title: string; plain: ReactNode; analogy: ReactNode; calc: ReactNode }) {
  return (
    <article id={id} className="card basics-term">
      <div className="basics-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{plain}</p>
      <p className="basics-analogy">
        <span>Think of it like</span> {analogy}
      </p>
      <p className="basics-calc">
        <span>In the calculator</span> {calc}
      </p>
    </article>
  );
}

export function MiningBasics({ live }: { live: Live }) {
  const drawsPerDay = live ? 86_400 / live.blockTimeSec : 720;
  const ex = live
    ? (() => {
        const oneIn = live.hashrateHs / EX.hs;
        const xmr = (EX.hs / live.hashrateHs) * drawsPerDay * live.blockRewardXmr;
        const revenue = live.priceUsd !== null ? xmr * live.priceUsd : null;
        const fee = revenue !== null ? revenue * (EX.poolFee / 100) : null;
        const kwh = (EX.watts / 1000) * 24;
        const power = kwh * EX.kwhPrice;
        const profit = revenue !== null && fee !== null ? revenue - fee - power : null;
        const soloYears = oneIn / drawsPerDay / 365;
        return { oneIn, xmr, revenue, fee, kwh, power, profit, soloYears };
      })()
    : null;

  return (
    <section id="mining-basics" className="section" style={{ paddingTop: "4.5rem" }}>
      <div className="section-head">
        <span className="eyebrow">Mining, explained simply</span>
        <h2 className="h2">Confused by the calculator? Start here.</h2>
        <p className="lead">A five-minute read. No maths or tech background needed.</p>
      </div>

      {/* 1. The big idea */}
      <div className="card basics-idea">
        <div>
          <h3>The big idea: a lottery that never stops</h3>
          <p>
            Monero runs a prize draw about <b>every 2 minutes</b>, which is {big(drawsPerDay)} draws a day. To take part, computers make
            guesses at a winning number. Whoever finds one first gets to add the next page to Monero&apos;s public record book of payments,
            and wins the prize: <b>brand-new Monero coins</b>.
          </p>
          <p className="muted">
            The guessing is hard work on purpose. It keeps the record book honest, because cheating would mean out-guessing everyone else
            in the world combined. That guessing work is what &ldquo;mining&rdquo; means.
          </p>
        </div>
        <ol className="basics-flow" aria-label="How mining works in four steps">
          <li><Cpu size={18} /> Your computer makes guesses</li>
          <li><Users size={18} /> A pool combines them with thousands of others</li>
          <li><Gift size={18} /> The pool wins draws and splits each prize</li>
          <li><Receipt size={18} /> Your share lands in your wallet</li>
        </ol>
      </div>

      {/* 2. Every calculator field, in plain words */}
      <h3 className="basics-sub">What each box in the calculator means</h3>
      <div className="basics-grid">
        <Term
          id="what-is-hashrate"
          icon={<Gauge size={20} />}
          title="Hashrate (H/s)"
          plain={
            <>
              A <b>hash</b> is one guess. <b>H/s</b> means <b>guesses per second</b>. Bigger numbers get short names: <b>kH/s</b> = a
              thousand, <b>MH/s</b> = a million, <b>GH/s</b> = a billion.
            </>
          }
          analogy={<>how many lottery tickets you can fill in each second. More tickets, more chances.</>}
          calc={
            <>
              Pick a preset, or type your own. A typical laptop does about <b>2,400 H/s</b> (2.4 kH/s). Once you&apos;re mining, the
              dashboard shows your real number.
            </>
          }
        />
        <Term
          id="what-is-network-hashrate"
          icon={<Globe2 size={20} />}
          title="Network hashrate"
          plain={<>Everyone&apos;s guesses per second, added together across the whole world.</>}
          analogy={<>the total number of tickets in the draw. Your chance is your tickets divided by all tickets.</>}
          calc={
            live && ex ? (
              <>
                Filled in live. Today it&apos;s about <b>{formatHashrate(live.hashrateHs)}</b>, so a laptop holds roughly{" "}
                <b>1 in {big(ex.oneIn)}</b> of all guesses.
              </>
            ) : (
              <>Filled in live from the Monero network.</>
            )
          }
        />
        <Term
          id="what-is-block-reward"
          icon={<Gift size={20} />}
          title="Block reward and block time"
          plain={
            <>
              The <b>block reward</b> is the prize for winning one draw. The <b>block time</b> is how often a draw happens: every 120
              seconds.
            </>
          }
          analogy={<>the jackpot size, and how often the lottery is drawn.</>}
          calc={
            live ? (
              <>
                Filled in live. Today&apos;s prize is about <b>{live.blockRewardXmr.toFixed(2)} XMR</b>
                {live.priceUsd !== null ? <> (about ${(live.blockRewardXmr * live.priceUsd).toFixed(0)})</> : null} per draw.
              </>
            ) : (
              <>Filled in live from the Monero network.</>
            )
          }
        />
        <Term
          id="what-is-a-pool"
          icon={<Users size={20} />}
          title="Pool and pool fee"
          plain={
            <>
              {ex ? (
                <>
                  Alone, a laptop would win a draw about <b>once every {ex.soloYears >= 2 ? big(ex.soloYears) : ex.soloYears.toFixed(1)} years</b>.
                </>
              ) : (
                <>Alone, a home computer would almost never win a draw.</>
              )}{" "}
              A <b>pool</b> combines thousands of miners, wins often, and splits each prize by how many guesses you put in. It keeps a
              small <b>fee</b> for running things.
            </>
          }
          analogy={<>an office lottery syndicate: everyone chips in, and every win is shared, so you get small, steady payouts.</>}
          calc={<>The pool we use (SupportXMR) charges about <b>0.6%</b> of what you earn.</>}
        />
        <Term
          id="what-is-power"
          icon={<Plug size={20} />}
          title="Power (W, watts)"
          plain={
            <>
              <b>Watts</b> measure how much electricity something uses <i>right now</i>. Guessing makes your processor work flat out, so the
              computer draws more power than when it&apos;s idle. That&apos;s the real cost of mining.
            </>
          }
          analogy={<>revving a car engine: more work, more fuel. A mining laptop (about 65 W) uses roughly what an old-style light bulb does.</>}
          calc={
            <>
              Enter the <b>extra</b> watts mining adds, not the whole computer. 65 W for 24 hours ={" "}
              <b>1.56 kWh</b> a day. A cheap plug-in power meter can measure it exactly.
            </>
          }
        />
        <Term
          id="what-is-kwh"
          icon={<Zap size={20} />}
          title="Electricity price ($/kWh)"
          plain={
            <>
              What you pay per <b>kilowatt-hour</b>, the unit on your electricity bill. <b>1 kWh</b> = using 1,000 watts for one hour.
            </>
          }
          analogy={<>the price per litre at the fuel pump. Watts are how fast you burn fuel; $/kWh is what each unit costs.</>}
          calc={
            <>
              Look at your bill (total cost ÷ kWh used). Then <b>kWh per day × price</b> = your daily electricity cost. Home prices are
              often $0.10–$0.30.
            </>
          }
        />
      </div>

      {/* 3. Worked example */}
      <h3 className="basics-sub">How the calculator gets its answer</h3>
      <div className="card basics-receipt">
        <p className="muted" style={{ marginTop: 0 }}>
          Here&apos;s the laptop example, step by step, with today&apos;s live numbers: 2,400 H/s, 65 W, electricity at $0.07/kWh, and a
          0.6% pool fee. It matches the calculator above when you pick &ldquo;Laptop&rdquo;.
        </p>
        {live && ex ? (
          <ol>
            <li>
              <span>
                <b>Your share of all guesses</b>
                <small>2,400 ÷ {formatHashrate(live.hashrateHs)}</small>
              </span>
              <b className="mono">1 in {big(ex.oneIn)}</b>
            </li>
            <li>
              <span>
                <b>Coins you&apos;d earn per day</b>
                <small>
                  your share × {big(drawsPerDay)} draws × {live.blockRewardXmr.toFixed(3)} XMR
                </small>
              </span>
              <b className="mono">{ex.xmr.toFixed(6)} XMR</b>
            </li>
            {ex.revenue !== null && live.priceUsd !== null ? (
              <li>
                <span>
                  <b>In dollars (revenue)</b>
                  <small>× ${live.priceUsd.toFixed(2)} per XMR</small>
                </span>
                <b className="mono">{money(ex.revenue)}</b>
              </li>
            ) : null}
            {ex.fee !== null ? (
              <li>
                <span>
                  <b>Minus the pool fee</b>
                  <small>0.6% of revenue</small>
                </span>
                <b className="mono">−${ex.fee.toFixed(4)}</b>
              </li>
            ) : null}
            <li>
              <span>
                <b>Minus electricity</b>
                <small>65 W × 24 h = {ex.kwh.toFixed(2)} kWh × $0.07</small>
              </span>
              <b className="mono" style={{ color: "var(--danger)" }}>−${ex.power.toFixed(3)}</b>
            </li>
            {ex.profit !== null ? (
              <li className="basics-total">
                <span>
                  <b>Profit per day</b>
                  <small>revenue − fee − electricity</small>
                </span>
                <b className="mono" style={{ color: ex.profit < 0 ? "var(--danger)" : "var(--ok)" }}>
                  {money(ex.profit)}
                </b>
              </li>
            ) : null}
          </ol>
        ) : (
          <p className="notice">Live network numbers are unavailable right now, so the worked example can&apos;t be shown. Try again shortly.</p>
        )}
        <p className="faint" style={{ marginBottom: 0, fontSize: ".85rem" }}>
          <b>Break-even $/kWh</b> in the calculator is the electricity price at which the last line would be exactly $0. If your price is
          lower, you make a profit; if it&apos;s higher, you lose money. Estimates only: difficulty and price change every day.
        </p>
      </div>

      {/* 4. Honest bottom line */}
      <div className="grid grid-2" style={{ marginTop: "1rem" }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>When home mining makes sense</h3>
          <ul className="basics-list">
            <li>Your electricity is free or very cheap (solar surplus, included in rent).</li>
            <li>You want to learn how crypto works by doing it.</li>
            <li>You like supporting the Monero network, and a few cents a day is fine.</li>
          </ul>
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>When it doesn&apos;t</h3>
          <ul className="basics-list">
            <li>You&apos;re paying normal home electricity prices and want profit.</li>
            <li>It&apos;s a laptop you rely on: long full-power runs make it hot and loud.</li>
            <li>Anyone promising big earnings from a home computer isn&apos;t being honest.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
