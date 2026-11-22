import { Suspense, type ReactNode } from "react";
import { Logo } from "@/components/shell";
import { AppFrame } from "./frame";

// Everything in /app reads browser-only state (the local store), so it renders on the
// client inside this boundary.
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center">
          <Logo className="animate-pulse text-3xl" />
        </div>
      }
    >
      <AppFrame>{children}</AppFrame>
    </Suspense>
  );
}
