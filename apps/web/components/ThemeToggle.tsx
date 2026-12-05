"use client";

import { Moon, Sun } from "lucide-react";
import { THEME_KEY } from "./theme";

export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    if (next === "light") root.dataset.theme = "light";
    else delete root.dataset.theme;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private mode: the choice just isn't remembered.
    }
  }
  // Both icons render; CSS shows the right one, so server and client markup always match.
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="Switch between light and dark mode" title="Light / dark mode">
      <Moon size={16} className="moon" />
      <Sun size={16} className="sun" />
    </button>
  );
}
