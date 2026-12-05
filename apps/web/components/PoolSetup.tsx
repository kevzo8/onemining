import { Check, ExternalLink } from "lucide-react";
import type { PoolPreset } from "../lib/pools";

// The extra setup a pool needs after you pick it. On the dashboard, live data ticks steps off:
// the payout threshold comes from the pool's API, and a rig reporting "Can't reach the pool"
// flags the network step. Without live data (the /pools page) every step is shown as a to-do.

type Live = { thresholdXmr?: number | null; netProblem?: boolean };

export function PoolSetup({ preset, live, compact = false }: { preset: PoolPreset; live?: Live; compact?: boolean }) {
  const steps = preset.setup.map((step) => {
    let status: "done" | "todo" | "problem" = "todo";
    let note: string | null = null;
    if (step.kind === "threshold" && live?.thresholdXmr) {
      status = live.thresholdXmr <= preset.goodPayoutXmr + 1e-9 ? "done" : "todo";
      note = `Your payout amount there right now: ${Number(live.thresholdXmr.toFixed(6))} XMR`;
    }
    if (step.kind === "network" && live) {
      status = live.netProblem ? "problem" : "todo";
      if (live.netProblem) note = "One of your rigs can't reach this pool right now.";
    }
    return { ...step, status, note };
  });
  const open = steps.filter((s) => s.required && s.status !== "done").length;

  return (
    <div className={`pool-setup ${compact ? "compact" : ""}`}>
      <div className="pool-setup-head">
        <strong>{preset.setup.some((s) => s.required) ? `Extra setup for ${preset.name}` : `${preset.name}: optional setup`}</strong>
        {live && preset.setup.some((s) => s.required) ? (
          <span className={`badge ${open ? "badge-warn" : "badge-ok"}`}>{open ? `${open} to do` : "All set"}</span>
        ) : null}
      </div>
      <ol>
        {steps.map((step, i) => (
          <li key={step.title} className={`is-${step.status}`}>
            {/* A plain numbered bullet, not a control: nothing to click here. */}
            <span className="pool-setup-icon" aria-hidden="true">
              {step.status === "done" ? <Check size={13} strokeWidth={3} /> : step.status === "problem" ? "!" : i + 1}
            </span>
            <span>
              <b>
                {step.title}
                {step.status === "done" ? <span className="sr-only"> (done)</span> : null}
              </b>
              <small>{step.body}</small>
              {step.note ? <small className="pool-setup-note">{step.note}</small> : null}
              {step.kind === "threshold" ? (
                <a href={preset.site} target="_blank" rel="noreferrer noopener" className="pool-setup-link">
                  Open {preset.name} <ExternalLink size={12} />
                </a>
              ) : null}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
