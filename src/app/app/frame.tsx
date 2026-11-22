"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BottomNav, Hydrated, RequireOnboarding } from "@/components/shell";

export function AppFrame({ children }: { children: ReactNode }) {
  const path = usePathname();
  const immersive = path.startsWith("/app/session/");
  return (
    <Hydrated>
      <RequireOnboarding>
        <main className={immersive ? "min-h-dvh" : "mx-auto min-h-dvh max-w-md px-4 pb-28 pt-4"}>{children}</main>
        {!immersive && <BottomNav />}
      </RequireOnboarding>
    </Hydrated>
  );
}
