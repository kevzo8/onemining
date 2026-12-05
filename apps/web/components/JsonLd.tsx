// Structured data (schema.org) that search engines read to understand a page.
// "<" is escaped so the JSON can never close the script tag early.
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
