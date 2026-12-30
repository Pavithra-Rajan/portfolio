import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { isPlainKeyPress } from "@/lib/shortcuts";
import { playNavigationKeySound } from "./TypewriterText";
import { ThemeToggle } from "./ThemeToggle";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";

const navItems = [
  { label: "Home", path: "/", key: "H" },
  { label: "Blogs", path: "/blogs", key: "B" },
  { label: "Musings", path: "/musings", key: "M" },
  { label: "Art", path: "/art", key: "A" },
  { label: "Reading", path: "/reading", key: "E" },
  { label: "Projects", path: "/projects", key: "P" },
  { label: "Work", path: "/work", key: "W" },
  { label: "Talks", path: "/talks", key: "T" },
  { label: "Resume", path: "/resume", key: "R" },
];

function isActivePath(pathname: string, path: string) {
  return pathname === path || (path !== "/" && pathname.startsWith(`${path}/`));
}

function NavItems({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const { pathname } = useLocation();

  return (
    <>
      {navItems.map((item) => {
        const isActive = isActivePath(pathname, item.path);
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => {
              playNavigationKeySound();
              onNavigate?.();
            }}
            aria-current={isActive ? "page" : undefined}
            aria-keyshortcuts={item.key}
            className={cn(
              "key group",
              className,
              isActive && "active !bg-primary !text-primary-foreground"
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "text-xs mr-1 font-mono transition-opacity",
                isActive
                  ? "text-primary-foreground opacity-70"
                  : "text-muted-foreground opacity-50 group-hover:opacity-100"
              )}
            >
              {item.key}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </>
  );
}

export function Navigation() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  // Pressing a tab's letter opens it
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isPlainKeyPress(e)) return;
      const item = navItems.find((i) => i.key === e.key.toUpperCase());
      if (!item || item.path === pathname) return;
      playNavigationKeySound();
      navigate(item.path);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, pathname]);

  return (
    <nav
      aria-label="Main"
      className="w-full border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50"
    >
      <div className="container py-4">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={() => playNavigationKeySound()}
            className="font-mono text-lg font-semibold tracking-tight text-foreground hover:text-primary transition-colors whitespace-nowrap"
          >
            Pavithra Rajan
          </Link>

          <div className="flex items-center gap-1">
            {/* All nine keys only fit on one row from lg up; below that they live in the menu */}
            <div className="hidden lg:flex items-center gap-1">
              <NavItems className="px-2" />
            </div>
            <ThemeToggle />
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <button aria-label="Open menu" className="lg:hidden p-2 hover:bg-accent rounded-md">
                  <Menu className="w-5 h-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64 overflow-y-auto" aria-describedby={undefined}>
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <div className="flex flex-col gap-4 mt-8">
                  <NavItems className="text-base" onNavigate={() => setIsOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
