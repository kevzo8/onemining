"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import type { Term } from "../content/education";

export function GlossarySearch({ terms }: { terms: Term[] }) {
  const [query, setQuery] = useState("");
  const sorted = useMemo(() => [...terms].sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" })), [terms]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? sorted.filter((t) => `${t.term} ${t.plain}`.toLowerCase().includes(q)) : sorted;
  }, [sorted, query]);

  return (
    <div>
      <div className="card" style={{ display: "flex", alignItems: "center", gap: ".6rem", padding: ".4rem .9rem", marginBottom: "1rem" }}>
        <Search size={17} color="var(--muted)" />
        <input
          className="input"
          style={{ border: "none", background: "transparent", boxShadow: "none", padding: ".5rem 0" }}
          placeholder={`Search ${terms.length} terms: blockchain, hashrate, seed phrase…`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search the glossary"
        />
      </div>
      <div className="grid grid-2">
        {shown.map((t) => {
          const external = t.link?.href.startsWith("http");
          return (
            <div key={t.term} className="card" style={{ padding: "1.1rem 1.2rem" }}>
              <strong>{t.term}</strong>
              <p className="muted" style={{ margin: ".35rem 0 0", fontSize: ".92rem" }}>{t.plain}</p>
              {t.link ? (
                <a
                  href={t.link.href}
                  className="glossary-link"
                  {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                >
                  {t.link.label} {external ? <ExternalLink size={12} /> : "→"}
                </a>
              ) : null}
            </div>
          );
        })}
      </div>
      {shown.length === 0 ? <p className="muted">No term matches “{query}”.</p> : null}
    </div>
  );
}
