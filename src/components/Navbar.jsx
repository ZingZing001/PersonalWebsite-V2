import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

// Section links are real hash routes (/#work), so they work from any page
// and every section stays deep-linkable.
const NAV = [
  { name: "Work", to: "/#work" },
  { name: "Projects", to: "/#projects" },
  { name: "Writing", to: "/blog", route: true },
  { name: "Contact", to: "/#contact" },
  { name: "Ask Me", to: "/ask-me", route: true },
];

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();

  // Close the menu on navigation; scroll to the hash target after route changes.
  useEffect(() => {
    setOpen(false);
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash]);

  const linkClass = (active) =>
    cn(
      "relative inline-flex h-11 items-center px-3 text-[0.9375rem] font-semibold transition-colors hover:text-primary",
      active ? "text-foreground after:absolute after:inset-x-3 after:bottom-2 after:h-[2px] after:bg-live" : "text-muted-foreground",
    );

  const links = NAV.map((item) =>
    item.route ? (
      <NavLink key={item.name} to={item.to} className={({ isActive }) => linkClass(isActive || pathname.startsWith(item.to + "/"))}>
        {item.name}
      </NavLink>
    ) : (
      <Link key={item.name} to={item.to} className={linkClass(false)}>
        {item.name}
      </Link>
    ),
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/95">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>
      <nav className="wrap flex h-14 items-center justify-between" aria-label="Main">
        <Link to="/" className="flex items-center gap-2.5 font-extrabold tracking-tight">
          <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-[2px] bg-foreground text-[0.8125rem] text-background">
            JZ
          </span>
          <span>Johnson Zhang</span>
        </Link>

        <div className="hidden items-center md:flex">
          {links}
          <span className="mx-2 h-5 w-px bg-border" aria-hidden="true" />
          <ThemeToggle />
        </div>

        <div className="flex items-center md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-11 w-11 place-items-center"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-border bg-background md:hidden">
          <div className="wrap flex flex-col py-3 [&>a]:h-12 [&>a]:px-0 [&>a]:text-lg">{links}</div>
        </div>
      )}
    </header>
  );
};
