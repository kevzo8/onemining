// Simple, single-colour operating-system marks for the guide's OS picker (they use currentColor).
export type Os = "windows" | "mac" | "linux";

export function OsIcon({ os, size = 16 }: { os: Os; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true } as const;
  if (os === "windows") {
    return (
      <svg {...common}>
        <path d="M2 4.6 10.2 3.5v7.9H2zM11.2 3.4 22 2v9.4H11.2zM2 12.4h8.2v7.9L2 19.2zM11.2 12.4H22V22l-10.8-1.5z" />
      </svg>
    );
  }
  if (os === "mac") {
    return (
      <svg {...common}>
        <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.8-1.1-2.8-4.2zM13.9 5.2c.7-.8 1.2-2 1-3.2-1 .1-2.2.7-3 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.3-.6 3-1.4z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <ellipse cx="12" cy="14.5" rx="6" ry="7" />
      <ellipse cx="12" cy="15.5" rx="3.6" ry="5" fill="#fff" opacity=".92" />
      <circle cx="12" cy="6.8" r="4.3" />
      <circle cx="10.4" cy="6.2" r="1" fill="#fff" />
      <circle cx="13.6" cy="6.2" r="1" fill="#fff" />
      <path d="M10.3 8.3h3.4L12 10z" fill="#f5b83d" />
      <path d="M5.5 21.5c0-1.4 1.6-2.2 3.4-1.6l-.6 2.3zM18.5 21.5c0-1.4-1.6-2.2-3.4-1.6l.6 2.3z" fill="#f5b83d" />
    </svg>
  );
}
