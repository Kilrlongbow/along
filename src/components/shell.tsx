"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CalendarDays, Compass, Handshake, MessageCircle, UserRound } from "lucide-react";
import { totalUnread } from "@/lib/repo";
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

/** Each tab also owns the older screens that now live under it. */
const tabs = [
  { href: "/app", label: "Discover", icon: Compass, owns: [] as string[] },
  { href: "/app/matches", label: "Matches", icon: Handshake, owns: ["/app/people"] },
  { href: "/app/activities", label: "Activities", icon: CalendarDays, owns: ["/app/activity", "/app/create", "/app/goals", "/app/progress"] },
  { href: "/app/messages", label: "Messages", icon: MessageCircle, owns: [] },
  { href: "/app/profile", label: "Profile", icon: UserRound, owns: ["/app/safety"] },
];

export function BottomNav() {
  const path = usePathname();
  const unread = useAlong(totalUnread);
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {tabs.map((t) => {
          const active =
            t.href === "/app" ? path === "/app" : [t.href, ...t.owns].some((p) => path.startsWith(p));
          const Icon = t.icon;
          const badge = t.href === "/app/messages" && unread > 0 ? unread : 0;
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
                <span className="relative">
                  <Icon className="size-5" aria-hidden />
                  {badge > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                      {badge > 9 ? "9+" : badge}
                    </span>
                  )}
                </span>
                {t.label}
                {badge > 0 && <span className="sr-only">, {badge} unread</span>}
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
