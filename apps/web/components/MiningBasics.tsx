import type { ReactNode } from "react";
import { Cpu, Gift, Receipt, Users } from "lucide-react";
import { formatHashrate } from "../lib/network";
import { BillArt, JackpotArt, LotteryArt, PoolArt, PowerArt, ShareArt, TicketsArt } from "./AnalogyArt";

// "Mining for beginners": a plain-English walk through every calculator field, with pictures.

type Live = { hashrateHs: number; blockRewardXmr: number; blockTimeSec: number; priceUsd: number | null } | null;

// Example figures use the calculator's "Laptop" preset.
const EX = { hs: 2400 };

const big = (n: number) => Math.round(n).toLocaleString("en-US");

function Term({ id, art, title, plain, analogy, calc }: { id: string; art: ReactNode; title: string; plain: ReactNode; analogy: ReactNode; calc: ReactNode }) {
  return (
    <article id={id} className="card basics-term">
      {art}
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
        const soloYears = oneIn / drawsPerDay / 365;
        return { oneIn, soloYears };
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
        <div className="stack" style={{ gap: ".8rem" }}>
        <LotteryArt />
        <ol className="basics-flow" aria-label="How mining works in four steps">
          <li><Cpu size={18} /> Your computer makes guesses</li>
          <li><Users size={18} /> A pool combines them with thousands of others</li>
          <li><Gift size={18} /> The pool wins draws and splits each prize</li>
          <li><Receipt size={18} /> Your share lands in your wallet</li>
        </ol>
        </div>
      </div>

      {/* 2. Every calculator field, in plain words */}
      <h3 className="basics-sub">What each box in the calculator means</h3>
      <div className="basics-grid">
        <Term
          id="what-is-hashrate"
          art={<TicketsArt />}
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
          art={<ShareArt oneIn={ex ? ex.oneIn : null} />}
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
          art={<JackpotArt reward={live ? live.blockRewardXmr : null} />}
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
          art={<PoolArt />}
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
          art={<PowerArt />}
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
          art={<BillArt />}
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
