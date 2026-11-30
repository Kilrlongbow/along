"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BottomNav, Hydrated, RequireOnboarding } from "@/components/shell";

const TOP = "pt-[max(1rem,env(safe-area-inset-top))]";

export function AppFrame({ children }: { children: ReactNode }) {
  const path = usePathname();
  // Live sessions take over the whole screen.
  const session = path.startsWith("/app/session/");
  // Chats go full screen too, like any messaging app: more room, composer by the thumb.
  const chat = /^\/app\/messages\/[^/]+$/.test(path);
  // Discover fits exactly one screen so the deck never scrolls under a swipe.
  const deck = path === "/app";

  const main = session
    ? "min-h-dvh"
    : chat
      ? "mx-auto min-h-dvh max-w-md px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))]"
      : deck
        ? `mx-auto flex h-dvh max-w-md flex-col overflow-hidden px-4 pb-[calc(4.75rem+env(safe-area-inset-bottom))] ${TOP}`
        : `mx-auto min-h-dvh max-w-md px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] ${TOP}`;

  return (
    <Hydrated>
      <RequireOnboarding>
        <main className={main}>{children}</main>
        {!session && !chat && <BottomNav />}
      </RequireOnboarding>
    </Hydrated>
  );
}
