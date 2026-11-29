"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Handshake, Undo2, X } from "lucide-react";
import { cn } from "../ui";

export type SwipeDir = "left" | "right";

const THRESHOLD = 110; // px of horizontal drag that counts as a swipe
const FLING_VELOCITY = 0.6; // px/ms: a quick flick counts even if short
const OUT_MS = 260;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * A stack of swipeable cards. Drag or flick the top card, use the buttons, or press ← / → when the
 * deck has focus. Elements marked `data-no-drag` inside a card (buttons, chips) stay clickable.
 */
export function SwipeDeck<T>({
  items,
  getKey,
  renderCard,
  onSwipe,
  onTap,
  onUndo,
  canUndo,
  likeLabel = "Let's go",
  empty,
}: {
  items: T[];
  getKey: (item: T) => string;
  renderCard: (item: T, top: boolean) => ReactNode;
  onSwipe: (item: T, dir: SwipeDir) => void;
  onTap?: (item: T) => void;
  onUndo?: () => void;
  canUndo?: boolean;
  likeLabel?: string;
  empty: ReactNode;
}) {
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [leaving, setLeaving] = useState<{ key: string; dir: SwipeDir } | null>(null);
  const start = useRef<{ x: number; y: number; t: number; id: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const top = items[0];

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function commit(dir: SwipeDir) {
    if (!top || leaving) return;
    const item = top;
    const done = () => {
      setLeaving(null);
      setDrag({ x: 0, y: 0, active: false });
      onSwipe(item, dir);
    };
    if (prefersReducedMotion()) return done();
    setLeaving({ key: getKey(item), dir });
    timer.current = setTimeout(done, OUT_MS);
  }

  function onPointerDown(e: React.PointerEvent) {
    if (leaving || (e.target as HTMLElement).closest("[data-no-drag]")) return;
    start.current = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({ x: 0, y: 0, active: true });
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!start.current || start.current.id !== e.pointerId) return;
    setDrag({ x: e.clientX - start.current.x, y: (e.clientY - start.current.y) * 0.3, active: true });
  }

  function onPointerUp(e: React.PointerEvent) {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    start.current = null;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    const v = Math.abs(dx) / Math.max(1, performance.now() - s.t);
    if (Math.abs(dx) > THRESHOLD || (v > FLING_VELOCITY && Math.abs(dx) > 40)) {
      commit(dx > 0 ? "right" : "left");
    } else {
      setDrag({ x: 0, y: 0, active: false });
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6 && top && onTap) onTap(top);
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowLeft") { e.preventDefault(); commit("left"); }
    if (e.key === "ArrowRight") { e.preventDefault(); commit("right"); }
  }

  const stack = items.slice(0, 3);
  const progress = Math.max(-1, Math.min(1, drag.x / THRESHOLD));

  return (
    <div>
      <div
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-roledescription="card deck"
        aria-label="Swipe deck. Use left and right arrow keys to pass or connect."
        className="relative mx-auto h-[clamp(380px,calc(100dvh-310px),540px)] w-full rounded-[32px] outline-none"
      >
        {stack.length === 0 && <div className="absolute inset-0 flex items-center">{empty}</div>}
        {stack
          .map((item, i) => {
            const key = getKey(item);
            const isTop = i === 0;
            const out = leaving?.key === key ? leaving.dir : null;
            let transform: string;
            if (out) {
              transform = `translate(${out === "right" ? 140 : -140}%, ${drag.y}px) rotate(${out === "right" ? 24 : -24}deg)`;
            } else if (isTop) {
              transform = `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 18}deg)`;
            } else {
              // Cards underneath grow towards full size as the top card moves away.
              const lift = leaving ? 1 : Math.abs(progress) * 0.5;
              const depth = Math.max(0, i - lift);
              transform = `translateY(${depth * 14}px) scale(${1 - depth * 0.045})`;
            }
            return (
              <div
                key={key}
                className={cn("absolute inset-0 touch-none select-none", isTop && "cursor-grab active:cursor-grabbing")}
                style={{
                  zIndex: 10 - i,
                  transform,
                  transition: isTop && drag.active && !out ? "none" : `transform ${OUT_MS}ms cubic-bezier(.2,.7,.3,1), opacity ${OUT_MS}ms`,
                  opacity: out ? 0 : 1,
                }}
                aria-hidden={!isTop}
                onPointerDown={isTop ? onPointerDown : undefined}
                onPointerMove={isTop ? onPointerMove : undefined}
                onPointerUp={isTop ? onPointerUp : undefined}
                onPointerCancel={isTop ? () => { start.current = null; setDrag({ x: 0, y: 0, active: false }); } : undefined}
              >
                {renderCard(item, isTop)}
                {isTop && (
                  <>
                    <Stamp side="right" opacity={out === "right" ? 1 : Math.max(0, progress)} label={likeLabel} />
                    <Stamp side="left" opacity={out === "left" ? 1 : Math.max(0, -progress)} label="Pass" />
                  </>
                )}
              </div>
            );
          })
          .reverse()}
      </div>

      <div className="mt-5 flex items-center justify-center gap-5">
        <RoundButton label="Pass" onClick={() => commit("left")} disabled={!top} className="size-16 text-muted">
          <X className="size-7" strokeWidth={2.5} />
        </RoundButton>
        {onUndo && (
          <RoundButton label="Undo last swipe" onClick={onUndo} disabled={!canUndo || !!leaving} className="size-12 text-life">
            <Undo2 className="size-5" />
          </RoundButton>
        )}
        <RoundButton label={likeLabel} onClick={() => commit("right")} disabled={!top} primary className="size-16">
          <Handshake className="size-7" />
        </RoundButton>
      </div>
    </div>
  );
}

function Stamp({ side, opacity, label }: { side: SwipeDir; opacity: number; label: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-6 rounded-2xl border-4 px-3 py-1 text-2xl font-black uppercase tracking-wider",
        side === "right" ? "left-6 -rotate-12 border-accent bg-white/80 text-accent" : "right-6 rotate-12 border-muted bg-white/80 text-muted",
      )}
      style={{ opacity }}
    >
      {label}
    </span>
  );
}

function RoundButton({ label, className, primary, children, ...props }: React.ComponentProps<"button"> & { label: string; primary?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "flex items-center justify-center rounded-full border shadow-md transition hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-40",
        primary ? "border-accent bg-accent text-white" : "border-line bg-surface",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
