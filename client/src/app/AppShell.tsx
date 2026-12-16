import { APP_TITLE, APP_LOGO } from "@/const";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Sun, Moon, Menu, X, GitBranch } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useMemo, useState, useEffect, type FormEvent, type ReactNode } from "react";
import { useTheme } from "@/contexts/ThemeContext";

type AppShellProps = {
  children: ReactNode;
  className?: string;
};

function useQueryParams() {
  const [location] = useLocation();
  return useMemo(() => {
    const url = new URL(location, window.location.origin);
    return url.searchParams;
  }, [location]);
}

const NAV_LINKS = [
  { href: "/",         label: "Network" },
  { href: "/people",   label: "People" },
  { href: "/families", label: "Families" },
  { href: "/search",   label: "Search" },
];

export function AppShell({ children, className }: AppShellProps) {
  const [location, setLocation] = useLocation();
  const params = useQueryParams();
  const initialQ = params.get("q") ?? "";
  const [q, setQ] = useState(initialQ);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme, switchable } = useTheme();

  // Track scroll for nav effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? location === "/" : location.startsWith(href);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next = q.trim();
    setLocation(next ? `/search?q=${encodeURIComponent(next)}` : "/search");
    setMobileOpen(false);
  };

  return (
    <div className={cn("min-h-screen bg-background text-foreground", className)}>
      {/* ─── Navigation ─────────────────────────────────── */}
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300",
          scrolled
            ? "backdrop-blur-2xl bg-background/80 border-b border-white/6 shadow-[0_1px_0_0_oklch(1_0_0/6%)]"
            : "bg-transparent"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/80 to-primary flex items-center justify-center shadow-lg glow-primary">
                <GitBranch className="w-4 h-4 text-white" />
              </div>
              <div className="absolute inset-0 rounded-lg bg-primary/40 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            <span className="font-extrabold text-[15px] tracking-tight text-foreground group-hover:text-gradient-primary transition-all duration-300"
              style={{ fontFamily: "'Syne', sans-serif" }}>
              {APP_TITLE}
            </span>
          </Link>

          {/* Desktop nav pill */}
          <nav className="hidden md:flex items-center bg-white/4 border border-white/6 rounded-full px-1.5 py-1 gap-0.5">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200",
                  isActive(href)
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isActive(href) && (
                  <span className="absolute inset-0 rounded-full bg-white/8 ring-1 ring-white/10" />
                )}
                <span className="relative">{label}</span>
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Search bar – desktop */}
            <form onSubmit={onSubmit} className="hidden sm:block">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-primary transition-colors duration-200" />
                <Input
                  value={q}
                  onChange={e => setQ(e.target.value)}
                  placeholder="Search the network…"
                  className="pl-8.5 pr-4 h-8.5 w-52 lg:w-64 rounded-full bg-white/5 border-white/8 text-xs placeholder:text-muted-foreground/60 focus-visible:ring-1 focus-visible:ring-primary/60 focus-visible:bg-white/8 transition-all duration-200"
                />
              </div>
            </form>

            {/* Theme toggle */}
            {switchable && (
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="w-8 h-8 rounded-full border border-white/8 hover:bg-white/8 text-muted-foreground hover:text-foreground transition-all duration-200"
              >
                {theme === "light"
                  ? <Moon className="w-3.5 h-3.5" />
                  : <Sun className="w-3.5 h-3.5 text-amber-400" />
                }
              </Button>
            )}

            {/* Mobile hamburger */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(v => !v)}
              className="md:hidden w-8 h-8 rounded-full border border-white/8 hover:bg-white/8"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
            </Button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/6 bg-background/95 backdrop-blur-2xl px-4 pb-4 pt-3 space-y-3">
            <form onSubmit={onSubmit}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={e => setQ(e.target.value)}
                  placeholder="Search…"
                  className="pl-8 h-9 rounded-full bg-white/5 border-white/8 text-sm w-full"
                />
              </div>
            </form>
            <nav className="grid grid-cols-2 gap-1.5">
              {NAV_LINKS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "px-4 py-2.5 rounded-xl text-sm font-medium text-center transition-all duration-200",
                    isActive(href)
                      ? "bg-primary/15 text-primary border border-primary/20"
                      : "bg-white/4 text-muted-foreground hover:text-foreground border border-white/6"
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* ─── Page content ─────────────────────────────────── */}
      <main className="pt-16 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-up">
          {children}
        </div>
      </main>
    </div>
  );
}
