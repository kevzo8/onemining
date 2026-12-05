import type { MetadataRoute } from "next";
import { absoluteUrl } from "../lib/site";

// Search engines and AI assistants are all welcome: the more places that can explain home mining
// honestly, the better. Only the API is kept out; the per-user dashboard carries its own noindex tag
// (blocking it here would stop crawlers from seeing that tag).
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/api/"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: AI_CRAWLERS, allow: "/", disallow },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
