"use client";

import { usePathname } from "next/navigation";
import { Zap } from "lucide-react";

// Every public page, in the order a newcomer needs them. Shared by the desktop bar and the phone menu.
// "How to mine" is where the mining journey starts, so it gets an outlined accent pill.
export const NAV_LINKS = [
  { href: "/start-mining", label: "How to mine", start: true },
  { href: "/profit", label: "Calculator" },
  { href: "/pools", label: "Pools" },
  { href: "/learn", label: "Learn" },
  { href: "/map", label: "How it works" },
];

export function NavLinks() {
  const path = usePathname();
  return (
    <>
      {NAV_LINKS.map((link) => {
        const active = path === link.href || path.startsWith(`${link.href}/`);
        const cls = [link.start ? "nav-start" : "", active ? "nav-active" : ""].filter(Boolean).join(" ");
        return (
          <a key={link.href} href={link.href} className={cls || undefined} aria-current={active ? "page" : undefined}>
            {link.start ? <Zap size={14} aria-hidden="true" /> : null}
            {link.label}
          </a>
        );
      })}
    </>
  );
}
