"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Compass, Plus, Target, TrendingUp, Users } from "lucide-react";
import { useAlong } from "@/lib/store";
import { cn } from "./ui";

/** Rehydrates the persisted store on the client before rendering children. */
export function Hydrated({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  const [ready, setReady] = useState(() => useAlong.persist.hasHydrated());
  useEffect(() => {
    if (useAlong.persist.hasHydrated()) return;
    const unsub = useAlong.persist.onFinishHydration(() => setReady(true));
    useAlong.persist.rehydrate();
    return unsub;
  }, []);
  if (!ready) return <>{fallback ?? <Loading />}</>;
  return <>{children}</>;
}

function Loading() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <Logo className="animate-pulse text-3xl" />
    </div>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-display font-bold tracking-tight", className)}>
      along<span className="text-accent">.</span>
    </span>
  );
}

const tabs = [
  { href: "/app", label: "Discover", icon: Compass },
  { href: "/app/goals", label: "Goals", icon: Target },
  { href: "/app/create", label: "Create", icon: Plus, primary: true },
  { href: "/app/people", label: "People", icon: Users },
  { href: "/app/progress", label: "Progress", icon: TrendingUp },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {tabs.map((t) => {
          const active = t.href === "/app" ? path === "/app" : path.startsWith(t.href);
          const Icon = t.icon;
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold",
                  active ? "text-brand" : "text-muted hover:text-ink",
                )}
              >
                {t.primary ? (
                  <span className="flex size-10 items-center justify-center rounded-full bg-accent text-white shadow-md">
                    <Icon className="size-5" aria-hidden />
                  </span>
                ) : (
                  <Icon className="size-5" aria-hidden />
                )}
                {!t.primary && t.label}
                {t.primary && <span className="sr-only">{t.label}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Sends people who haven't onboarded yet to onboarding. */
export function RequireOnboarding({ children }: { children: ReactNode }) {
  const onboarded = useAlong((s) => s.profile.onboarded);
  const router = useRouter();
  useEffect(() => {
    if (!onboarded) router.replace("/onboarding");
  }, [onboarded, router]);
  if (!onboarded) return null;
  return <>{children}</>;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<"system" | "light" | "dark">(() => {
    if (typeof document === "undefined") return "system";
    const t = document.documentElement.dataset.theme;
    return t === "light" || t === "dark" ? t : "system";
  });
  function apply(next: typeof theme) {
    setTheme(next);
    applyTheme(next);
  }
  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex rounded-full border border-line bg-surface p-1">
      {(["system", "light", "dark"] as const).map((t) => (
        <button
          key={t}
          role="radio"
          aria-checked={theme === t}
          onClick={() => apply(t)}
          className={cn(
            "rounded-full px-3 py-1.5 text-sm font-medium capitalize",
            theme === t ? "bg-brand text-brand-ink" : "text-muted",
          )}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function applyTheme(next: "system" | "light" | "dark") {
  const root = document.documentElement;
  if (next === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", next);
  try {
    if (next === "system") localStorage.removeItem("along-theme");
    else localStorage.setItem("along-theme", next);
  } catch {
    /* storage unavailable: theme still applies for this visit */
  }
}
