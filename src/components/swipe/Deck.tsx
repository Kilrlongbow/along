"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Handshake, Undo2, X } from "lucide-react";
import { cn } from "../ui";

export type SwipeDir = "left" | "right";

/** A swipe counts once the card has moved this share of its width (min 70px)… */
const THRESHOLD_RATIO = 0.28;
/** …or on a quick flick in the same direction, even if short. px/ms. */
const FLING_VELOCITY = 0.45;
/** Movement before we decide between "this is a swipe" and "this is a tap or a scroll". */
const SLOP = 8;
const OUT_MS = 280;
const HINT_KEY = "along-swipe-hint-seen";

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A short buzz on Android. iOS Safari ignores this silently. */
function buzz(ms: number) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* not supported */
  }
}

function hintSeen() {
  try {
    return localStorage.getItem(HINT_KEY) === "1";
  } catch {
    return true;
  }
}

interface Gesture {
  id: number;
  x0: number;
  y0: number;
  lastX: number;
  lastT: number;
  vx: number;
  width: number;
  dragging: boolean;
  crossed: boolean;
}

/**
 * A stack of swipeable cards, built for thumbs:
 * - drag from anywhere on the card, including its chips; a tap still works as a tap
 * - a swipe needs about a quarter of the card's width, or a quick flick
 * - vertical movement is left to the page, so the card never fights scrolling
 * - a buzz when you pass the point of no return, and a tint showing what will happen
 * Buttons and ← / → keys do the same thing.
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
  const [leaving, setLeaving] = useState<{ key: string; dir: SwipeDir; from: number } | null>(null);
  const [showHint, setShowHint] = useState(() => !hintSeen());
  const g = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const top = items[0];

  const [width, setWidth] = useState(360);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth || 360));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  function dismissHint() {
    if (!showHint) return;
    setShowHint(false);
    try {
      localStorage.setItem(HINT_KEY, "1");
    } catch {
      /* ignore */
    }
  }

  function commit(dir: SwipeDir) {
    if (!top || leaving) return;
    dismissHint();
    buzz(15);
    const item = top;
    const done = () => {
      setLeaving(null);
      setDrag({ x: 0, y: 0, active: false });
      onSwipe(item, dir);
    };
    if (prefersReducedMotion()) return done();
    setLeaving({ key: getKey(item), dir, from: drag.x });
    timer.current = setTimeout(done, OUT_MS);
  }

  function threshold(width: number) {
    return Math.max(70, width * THRESHOLD_RATIO);
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (leaving || (e.pointerType === "mouse" && e.button !== 0)) return;
    suppressClick.current = false;
    g.current = {
      id: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
      width: e.currentTarget.offsetWidth,
      dragging: false,
      crossed: false,
    };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const s = g.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x0;
    const dy = e.clientY - s.y0;

    if (!s.dragging) {
      if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
      // Mostly vertical: it's a scroll, not a swipe. Let the page have it.
      if (Math.abs(dy) > Math.abs(dx)) {
        g.current = null;
        return;
      }
      s.dragging = true;
      suppressClick.current = true;
      dismissHint();
      try {
        e.currentTarget.setPointerCapture(e.pointerId); // keep the card even if the finger leaves it
      } catch {
        /* pointer already gone */
      }
    }

    const now = performance.now();
    const dt = Math.max(1, now - s.lastT);
    s.vx = 0.7 * ((e.clientX - s.lastX) / dt) + 0.3 * s.vx; // smoothed velocity
    s.lastX = e.clientX;
    s.lastT = now;

    const past = Math.abs(dx) > threshold(s.width);
    if (past !== s.crossed) {
      s.crossed = past;
      if (past) buzz(8);
    }
    setDrag({ x: dx, y: dy * 0.25, active: true });
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const s = g.current;
    g.current = null;
    if (!s || s.id !== e.pointerId) return;

    if (!s.dragging) {
      // A tap. Buttons inside the card (data-no-drag) handle their own click.
      if (top && onTap && !(e.target as HTMLElement).closest("[data-no-drag]")) onTap(top);
      return;
    }
    const dx = e.clientX - s.x0;
    const flung = Math.abs(s.vx) > FLING_VELOCITY && Math.sign(s.vx) === Math.sign(dx) && Math.abs(dx) > 30;
    if (Math.abs(dx) > threshold(s.width) || flung) commit(dx > 0 ? "right" : "left");
    else setDrag({ x: 0, y: 0, active: false });
  }

  function onPointerCancel() {
    g.current = null;
    setDrag({ x: 0, y: 0, active: false });
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowLeft") { e.preventDefault(); commit("left"); }
    if (e.key === "ArrowRight") { e.preventDefault(); commit("right"); }
  }

  const progress = Math.max(-1, Math.min(1, drag.x / threshold(width)));
  const stack = items.slice(0, 3);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={areaRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-roledescription="card deck"
        aria-label="Swipe deck. Swipe or use the left and right arrow keys to pass or connect."
        className="relative min-h-0 flex-1 rounded-[32px] outline-none"
      >
        {stack.length === 0 && <div className="absolute inset-0 flex items-center">{empty}</div>}
        {stack
          .map((item, i) => {
            const key = getKey(item);
            const isTop = i === 0;
            const out = leaving?.key === key ? leaving.dir : null;
            let transform: string;
            if (out) {
              const sign = out === "right" ? 1 : -1;
              transform = `translate(${sign * (width * 1.6)}px, ${drag.y}px) rotate(${sign * 22}deg)`;
            } else if (isTop) {
              transform = `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 16}deg)`;
            } else {
              // Cards underneath rise as the top one moves away.
              const lift = leaving ? 1 : Math.abs(progress) * 0.6;
              const depth = Math.max(0, i - lift);
              transform = `translateY(${depth * 12}px) scale(${1 - depth * 0.04})`;
            }
            return (
              <div
                key={key}
                className={cn(
                  "swipe-card absolute inset-0 select-none",
                  isTop && "cursor-grab touch-pan-y active:cursor-grabbing",
                  isTop && showHint && !drag.active && !leaving && "animate-nudge",
                )}
                style={{
                  zIndex: 10 - i,
                  transform,
                  transition: isTop && drag.active && !out ? "none" : `transform ${OUT_MS}ms cubic-bezier(.2,.75,.3,1), opacity ${OUT_MS}ms`,
                  opacity: out ? 0 : 1,
                }}
                aria-hidden={!isTop}
                onPointerDown={isTop ? onPointerDown : undefined}
                onPointerMove={isTop ? onPointerMove : undefined}
                onPointerUp={isTop ? onPointerUp : undefined}
                onPointerCancel={isTop ? onPointerCancel : undefined}
                onClickCapture={
                  isTop
                    ? (e) => {
                        // A drag that started on a chip shouldn't also "click" it.
                        if (suppressClick.current) {
                          e.preventDefault();
                          e.stopPropagation();
                          suppressClick.current = false;
                        }
                      }
                    : undefined
                }
              >
                {renderCard(item, isTop)}
                {isTop && (
                  <>
                    <div
                      aria-hidden
                      className={cn("pointer-events-none absolute inset-0 rounded-[32px]", progress >= 0 ? "bg-accent" : "bg-ink")}
                      style={{ opacity: out ? 0.18 : Math.abs(progress) * 0.18 }}
                    />
                    <Stamp side="right" amount={out === "right" ? 1 : Math.max(0, progress)} label={likeLabel} />
                    <Stamp side="left" amount={out === "left" ? 1 : Math.max(0, -progress)} label="Pass" />
                  </>
                )}
              </div>
            );
          })
          .reverse()}

        {showHint && top && !drag.active && (
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center">
            <span className="flex items-center gap-3 rounded-full bg-ink/85 px-4 py-2 text-sm font-semibold text-bg shadow-lg">
              <span>← Pass</span>
              <span className="opacity-50">·</span>
              <span>{likeLabel} →</span>
            </span>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-center gap-6 pt-3">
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

function Stamp({ side, amount, label }: { side: SwipeDir; amount: number; label: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-6 rounded-2xl border-4 bg-white/85 px-3 py-1 text-2xl font-black uppercase tracking-wider",
        side === "right" ? "left-6 border-accent text-accent" : "right-6 border-muted text-muted",
      )}
      style={{ opacity: amount, transform: `rotate(${side === "right" ? -12 : 12}deg) scale(${0.8 + amount * 0.2})` }}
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
        "flex items-center justify-center rounded-full border shadow-md transition active:scale-90 disabled:pointer-events-none disabled:opacity-40",
        primary ? "border-accent bg-accent text-white" : "border-line bg-surface",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
