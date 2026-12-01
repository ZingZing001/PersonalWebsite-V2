import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

// Section links are real hash routes (/#work), so they work from any page
// and every section stays deep-linkable. `section` is the home-page section
// the item tracks while scrolling.
const NAV = [
  { name: "Work", to: "/#work", section: "work" },
  { name: "Projects", to: "/#projects", section: "projects" },
  { name: "Writing", to: "/blog", route: true, section: "writing" },
  { name: "Contact", to: "/#contact", section: "contact" },
  { name: "Ask Me", to: "/ask-me", route: true },
];

// Which nav item matches what the visitor is looking at: the route on inner
// pages, the section crossing the middle of the screen on the home page.
// Sections with no nav item (hero, toolkit) leave nothing active.
const useActiveItem = (pathname) => {
  const [section, setSection] = useState(null);
  const onHome = pathname === "/";

  useEffect(() => {
    if (!onHome || typeof IntersectionObserver === "undefined") return setSection(null);
    const inView = new Set();
    const order = NAV.filter((n) => n.section).map((n) => n.section);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.isIntersecting ? inView.add(e.target.id) : inView.delete(e.target.id);
        setSection(order.find((id) => inView.has(id)) ?? null);
      },
      { rootMargin: "-45% 0px -54% 0px" }, // a thin band across the middle of the viewport
    );
    for (const id of order) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [onHome]);

  if (onHome) return NAV.find((n) => n.section === section)?.name ?? null;
  return NAV.find((n) => n.route && (pathname === n.to || pathname.startsWith(`${n.to}/`)))?.name ?? null;
};

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const active = useActiveItem(pathname);

  // Close the menu on navigation; scroll to the hash target after route changes.
  useEffect(() => {
    setOpen(false);
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash]);

  // One shared underline that swims to the active item (Emil: transform only,
  // an interruptible transition, ~260ms ease-out; reduced motion just fades).
  const itemRefs = useRef({});
  const [bar, setBar] = useState(null);
  const lastBar = useRef(null);
  useLayoutEffect(() => {
    const place = () => {
      const el = active && itemRefs.current[active];
      if (!el) return setBar(null);
      const next = { x: el.offsetLeft + 12, w: el.offsetWidth - 24 };
      lastBar.current = next;
      setBar(next);
    };
    place();
    window.addEventListener("resize", place);
    document.fonts?.ready.then(place); // web fonts change link widths after first paint
    return () => window.removeEventListener("resize", place);
  }, [active]);
  const shown = bar ?? lastBar.current;

  const isActive = (item) => item.name === active;
  // "location" for a section of the home page, "page" for a route.
  const current = (item) => (isActive(item) ? (pathname === "/" ? "location" : "page") : undefined);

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
          <div className="relative flex items-center">
            {NAV.map((item) => {
              return (
                <Link
                  key={item.name}
                  to={item.to}
                  ref={(el) => (itemRefs.current[item.name] = el)}
                  aria-current={current(item)}
                  className={cn(
                    "inline-flex h-11 items-center px-3 text-[0.9375rem] font-semibold transition-colors duration-200 hover:text-primary",
                    isActive(item) ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {item.name}
                </Link>
              );
            })}
            <span
              aria-hidden="true"
              data-testid="nav-indicator"
              className="nav-indicator pointer-events-none absolute bottom-2 left-0 h-[2px] w-px origin-left bg-live"
              style={{
                transform: shown ? `translateX(${shown.x}px) scaleX(${shown.w})` : "scaleX(0)",
                opacity: bar ? 1 : 0,
              }}
            />
          </div>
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
          {/* Links size to their text, so the active underline matches the word. */}
          <div className="wrap flex flex-col items-start py-3">
            {NAV.map((item) => (
              <Link
                key={item.name}
                to={item.to}
                aria-current={current(item)}
                className={cn(
                  "relative inline-flex h-12 items-center text-lg font-semibold",
                  isActive(item)
                    ? "text-foreground after:absolute after:inset-x-0 after:bottom-2.5 after:h-[2px] after:bg-live"
                    : "text-muted-foreground",
                )}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
