import { Menu } from "lucide-react";
import { BRAND } from "../app/brand";
import { LogoMark } from "./LogoMark";
import { ThemeToggle } from "./ThemeToggle";
import { NavLinks } from "./NavLinks";

export function SiteNav() {
  return (
    <header className="site-nav">
      <div className="container">
        <a className="brand" href="/">
          <LogoMark size={30} />
          {BRAND.name}
        </a>
        <div className="row" style={{ gap: ".5rem", flexWrap: "nowrap" }}>
          <nav className="nav-links" aria-label="Primary">
            <NavLinks />
            <a
              className="btn btn-sm nav-cta"
              href="/dashboard"
              style={{ marginLeft: ".4rem" }}
            >
              Dashboard
            </a>
          </nav>
          <ThemeToggle />
          <details className="mobile-menu">
            <summary aria-label="Open menu">
              <Menu size={18} />
            </summary>
            <nav aria-label="Mobile">
              <NavLinks />
              <a
                href="/dashboard"
                className="btn btn-primary btn-sm"
                style={{ marginTop: ".3rem" }}
              >
                Open dashboard
              </a>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
