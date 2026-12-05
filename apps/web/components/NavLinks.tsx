"use client";

import { usePathname } from "next/navigation";

// Every public page, in the order a newcomer needs them. Shared by the desktop bar and the phone menu.
export const NAV_LINKS = [
  { href: "/start-mining", label: "How to mine" },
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
        return (
          <a key={link.href} href={link.href} className={active ? "nav-active" : undefined} aria-current={active ? "page" : undefined}>
            {link.label}
          </a>
        );
      })}
    </>
  );
}
