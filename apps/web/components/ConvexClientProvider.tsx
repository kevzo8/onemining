"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { useState, type ReactNode } from "react";

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  const [client] = useState(() => (url ? new ConvexReactClient(url) : null));
  if (!client) {
    return <div className="notice notice-danger">The dashboard isn&apos;t configured (NEXT_PUBLIC_CONVEX_URL is missing).</div>;
  }
  return <ConvexProvider client={client}>{children}</ConvexProvider>;
}
