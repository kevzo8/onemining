"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Term } from "../content/education";

export function GlossarySearch({ terms }: { terms: Term[] }) {
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? terms.filter((t) => `${t.term} ${t.plain}`.toLowerCase().includes(q)) : terms;
  }, [terms, query]);

  return (
    <div>
      <div className="card" style={{ display: "flex", alignItems: "center", gap: ".6rem", padding: ".4rem .9rem", marginBottom: "1rem" }}>
        <Search size={17} color="var(--muted)" />
        <input
          className="input"
          style={{ border: "none", background: "transparent", boxShadow: "none", padding: ".5rem 0" }}
          placeholder={`Search ${terms.length} terms: hashrate, pool, seed phrase…`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search the glossary"
        />
      </div>
      <div className="grid grid-2">
        {shown.map((t) => (
          <div key={t.term} className="card" style={{ padding: "1.1rem 1.2rem" }}>
            <strong>{t.term}</strong>
            <p className="muted" style={{ margin: ".35rem 0 0", fontSize: ".92rem" }}>{t.plain}</p>
          </div>
        ))}
      </div>
      {shown.length === 0 ? <p className="muted">No term matches “{query}”.</p> : null}
    </div>
  );
}
