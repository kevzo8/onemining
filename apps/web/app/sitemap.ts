import type { MetadataRoute } from "next";
import { absoluteUrl } from "../lib/site";

// Public pages only. The dashboard is private per user (noindex) and /observability redirects.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/start-mining"), lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/profit"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/learn"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/pools"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/map"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ];
}
