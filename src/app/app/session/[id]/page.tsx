"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, CameraOff, Check, Hand, Heart, Mic, MicOff, Pause, Play, Sparkles, Square, X } from "lucide-react";
import { ACTIVITY_TYPES, CATEGORIES, typeById } from "@/data/catalog";
import { TypeIcon } from "@/components/activity";
import { Avatar, Button, CAT_STYLE, Chip, cn, inputCls } from "@/components/ui";
import { ME, visibleParticipants, visibleUsers } from "@/lib/repo";
import { useAlong } from "@/lib/store";
import type { User } from "@/lib/types";

type Phase = "setup" | "live" | "reflect" | "done";
type FeedItem = { id: number; who: User | "me" | "system"; text: string };

const CHEERS = ["You've got this!", "Nice work 💪", "Halfway there!", "Keep going!", "Proud of us 🙌"];
const FEELINGS = [
  { v: 1, e: "😩", l: "Rough" },
  { v: 2, e: "😕", l: "Meh" },
  { v: 3, e: "🙂", l: "Okay" },
  { v: 4, e: "😊", l: "Good" },
  { v: 5, e: "🤩", l: "Great" },
] as const;

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function SessionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const state = useAlong();
  const completeSession = useAlong((s) => s.completeSession);
  const toggleFriend = useAlong((s) => s.toggleFriend);
  const friendIds = useAlong((s) => s.friendIds);

  const activity = id === "quick" ? null : state.activities.find((a) => a.id === id) ?? null;

  const [typeId, setTypeId] = useState(activity?.typeId ?? state.profile.interests[0] ?? "study");
  const type = typeById(typeId);

  // Partners: real participants for a planned activity, or people around for a quick session.
  const partners = useMemo<User[]>(() => {
    if (activity) return visibleParticipants(state, activity).filter((u) => u.id !== ME).slice(0, 5);
    const pool = visibleUsers(state);
    const keen = pool.filter((u) => u.interests.includes(typeId));
    return [...keen, ...pool.filter((u) => !keen.includes(u))].slice(0, 3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activity?.id, typeId, state.blockedIds]);

  const [phaseState, setPhase] = useState<Phase>("setup");
  const [intention, setIntention] = useState("");
  const [minutes, setMinutes] = useState(() => Math.min(activity?.durationMin ?? 25, 90));
  const [remaining, setRemaining] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  const [mic, setMic] = useState(false);
  const [cam, setCam] = useState(false);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [feeling, setFeeling] = useState<1 | 2 | 3 | 4 | 5 | null>(null);
  const [reflection, setReflection] = useState("");
  const startedAt = useRef<number>(0);
  const phase: Phase = phaseState === "live" && remaining === 0 ? "reflect" : phaseState;
  const feedId = useRef(0);

  const push = (who: FeedItem["who"], text: string) =>
    setFeed((f) => [{ id: ++feedId.current, who, text }, ...f].slice(0, 30));

  // Countdown: one tick per second while running; reaching zero moves to reflection.
  useEffect(() => {
    if (phase !== "live" || !running || remaining <= 0) return;
    const t = setTimeout(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearTimeout(t);
  }, [phase, running, remaining]);

  // Simulated partner presence: status updates and the odd cheer.
  useEffect(() => {
    if (phase !== "live" || !running || partners.length === 0) return;
    const t = setInterval(() => {
      const p = partners[Math.floor(Math.random() * partners.length)];
      if (Math.random() < 0.7) {
        const line = type.statusLines[Math.floor(Math.random() * type.statusLines.length)];
        setStatuses((s) => ({ ...s, [p.id]: line }));
      } else {
        push(p, CHEERS[Math.floor(Math.random() * CHEERS.length)]);
      }
    }, 6000);
    return () => clearInterval(t);
  }, [phase, running, partners, type]);

  function start() {
    startedAt.current = Date.now();
    setRemaining(minutes * 60);
    setRunning(true);
    setPhase("live");
    const initial: Record<string, string> = {};
    partners.forEach((p, i) => (initial[p.id] = type.statusLines[i % type.statusLines.length]));
    setStatuses(initial);
    push("system", `Session started. ${partners.length ? `${partners.map((p) => p.name).join(", ")} ${partners.length > 1 ? "are" : "is"} here with you.` : "Others can drop in any time."}`);
    if (intention.trim()) push("me", `My intention: ${intention.trim()}`);
    partners.slice(0, 2).forEach((p, i) =>
      setTimeout(() => push(p, i === 0 ? `Hi! Going for: ${activity?.goal ?? type.goalSuggestions[0]}` : "Let's do this 👋"), 1200 + i * 1500),
    );
  }

  function finish() {
    setRunning(false);
    setPhase("reflect");
  }

  function save() {
    const spent = Math.max(1, Math.round((minutes * 60 - remaining) / 60));
    completeSession({
      activityId: activity?.id ?? null,
      typeId,
      intention: intention.trim() || (activity?.goal ?? type.goalSuggestions[0]),
      minutes: spent,
      feeling: feeling ?? undefined,
      reflection: reflection.trim() || undefined,
      partnerIds: partners.map((p) => p.id),
    });
    setPhase("done");
  }

  const total = minutes * 60;
  const pct = phase === "live" ? 1 - remaining / total : 0;
  const R = 108;
  const C = 2 * Math.PI * R;

  // ---------- Setup ----------
  if (phase === "setup") {
    return (
      <div className="mx-auto max-w-md px-4 pb-32 pt-4">
        <div className="mb-6 flex items-center justify-between">
          <button onClick={() => router.back()} className="-ml-2 rounded-full p-2 hover:bg-surface-2" aria-label="Close"><X className="size-5" /></button>
          <span className="text-sm font-medium text-muted">{activity ? "Session" : "Quick session"}</span>
          <span className="w-9" />
        </div>

        <div className="flex items-center gap-3">
          <TypeIcon typeId={typeId} size={52} />
          <div>
            <p className={cn("text-sm font-semibold", CAT_STYLE[type.category].text)}>{type.label}</p>
            <h1 className="font-display text-2xl font-semibold leading-tight">{activity?.title ?? "Start something now"}</h1>
          </div>
        </div>

        {!activity && (
          <div className="mt-6 space-y-3">
            <p className="text-sm font-semibold">What are you doing?</p>
            {CATEGORIES.map((c) => (
              <div key={c.id} className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
                {ACTIVITY_TYPES.filter((t) => t.category === c.id).map((t) => (
                  <Chip key={t.id} active={typeId === t.id} onClick={() => setTypeId(t.id)} className="text-xs">
                    <span aria-hidden>{t.emoji}</span> {t.label}
                  </Chip>
                ))}
              </div>
            ))}
          </div>
        )}

        <label className="mt-6 block">
          <span className="mb-1.5 block text-sm font-semibold">Your intention for this session</span>
          <input className={inputCls} value={intention} onChange={(e) => setIntention(e.target.value)} placeholder={activity?.goal ?? type.goalSuggestions[0]} />
          <span className="mt-1.5 block text-sm text-muted">Small and concrete works best. Just the first step is fine.</span>
        </label>

        <div className="mt-6">
          <p className="mb-2 text-sm font-semibold">Timer</p>
          <div className="flex flex-wrap gap-2">
            {[1, 15, 25, 50, 75].map((m) => (
              <Chip key={m} active={minutes === m} onClick={() => setMinutes(m)}>{m === 1 ? "1 min (demo)" : `${m} min`}</Chip>
            ))}
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-line bg-surface p-4">
          <p className="text-sm font-semibold">{partners.length ? "Doing it with you" : "No one here yet"}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {partners.map((p) => (
              <span key={p.id} className="flex items-center gap-2 text-sm"><Avatar user={p} size={28} />{p.name}</span>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">Camera and mic start off. Turn them on only if you want to.</p>
        </div>

        <div className="fixed inset-x-0 bottom-0 border-t border-line bg-bg/95 px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur">
          <div className="mx-auto max-w-md">
            <Button size="lg" variant="accent" className="w-full" onClick={start}>
              <Play className="size-4 fill-current" aria-hidden /> Start together
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Done ----------
  if (phase === "done") {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-4 py-10 text-center">
        <div className="animate-pop flex size-20 items-center justify-center rounded-full bg-brand text-brand-ink"><Check className="size-10" /></div>
        <h1 className="mt-6 font-display text-3xl font-semibold">You showed up.</h1>
        <p className="mt-2 text-muted">That&apos;s the hardest part. Your session is saved to Progress.</p>
        {partners.length > 0 && (
          <div className="mt-8 w-full rounded-3xl border border-line bg-surface p-4 text-left">
            <p className="text-sm font-semibold">Do it again with…</p>
            <ul className="mt-3 space-y-2">
              {partners.map((p) => {
                const fr = friendIds.includes(p.id);
                return (
                  <li key={p.id} className="flex items-center gap-3">
                    <Avatar user={p} size={36} />
                    <span className="flex-1 font-medium">{p.name}</span>
                    <Button size="sm" variant={fr ? "secondary" : "primary"} onClick={() => toggleFriend(p.id)}>
                      {fr ? "Partner ✓" : "Add partner"}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="mt-8 flex w-full gap-2">
          <Link href="/app/progress" className="flex h-12 flex-1 items-center justify-center rounded-full border border-line bg-surface font-semibold">See progress</Link>
          <Link href="/app" className="flex h-12 flex-1 items-center justify-center rounded-full bg-brand font-semibold text-brand-ink">Done</Link>
        </div>
      </div>
    );
  }

  // ---------- Reflect ----------
  if (phase === "reflect") {
    return (
      <div className="mx-auto max-w-md px-4 pb-32 pt-10">
        <Sparkles className="size-8 text-accent" aria-hidden />
        <h1 className="mt-3 font-display text-3xl font-semibold">Nice. How did that feel?</h1>
        <p className="mt-1 text-muted">{intention || activity?.goal || type.goalSuggestions[0]}</p>
        <div className="mt-6 grid grid-cols-5 gap-2" role="radiogroup" aria-label="How did it feel">
          {FEELINGS.map((f) => (
            <button key={f.v} role="radio" aria-checked={feeling === f.v} onClick={() => setFeeling(f.v)}
              className={cn("flex flex-col items-center gap-1 rounded-2xl border py-3", feeling === f.v ? "border-brand bg-brand-soft" : "border-line bg-surface")}>
              <span className="text-2xl" aria-hidden>{f.e}</span>
              <span className="text-xs font-medium">{f.l}</span>
            </button>
          ))}
        </div>
        <label className="mt-6 block">
          <span className="mb-1.5 block text-sm font-semibold">Anything to remember? <span className="font-normal text-muted">(optional)</span></span>
          <textarea rows={3} className={inputCls} value={reflection} onChange={(e) => setReflection(e.target.value)} placeholder="What went well, what to try next time…" />
        </label>
        <div className="fixed inset-x-0 bottom-0 border-t border-line bg-bg/95 px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur">
          <div className="mx-auto max-w-md"><Button size="lg" className="w-full" onClick={save}>Save session</Button></div>
        </div>
      </div>
    );
  }

  // ---------- Live ----------
  return (
    <div className="flex min-h-dvh flex-col bg-[#14201b] text-white">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-6 pt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 font-semibold">
            <span className="size-2 animate-pulse rounded-full bg-[#ff8a70]" /> Live · {type.label}
          </span>
          <span className="text-white/70">{partners.length + 1} here</span>
        </div>

        {/* Timer */}
        <div className="relative mx-auto mt-6 size-64">
          <svg viewBox="0 0 240 240" className="size-full -rotate-90" aria-hidden>
            <circle cx="120" cy="120" r={R} stroke="rgba(255,255,255,0.12)" strokeWidth="10" fill="none" />
            <circle cx="120" cy="120" r={R} stroke="#5cc6a5" strokeWidth="10" fill="none" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: "stroke-dashoffset 1s linear" }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-5xl font-semibold tabular-nums" role="timer" aria-live="off">{fmt(remaining)}</span>
            <span className="mt-1 max-w-[180px] truncate text-sm text-white/70">{intention || activity?.goal || "Focus"}</span>
          </div>
        </div>

        {/* Presence */}
        <ul className="mt-6 grid grid-cols-2 gap-2">
          <li className="flex items-center gap-2 rounded-2xl bg-white/10 p-2.5">
            <span className="relative"><span className="flex size-9 items-center justify-center rounded-full bg-[#1F6F5C] font-bold">{(state.profile.name || "Y")[0]}</span>
              <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[#14201b] bg-[#63c98f]" /></span>
            <span className="min-w-0 text-sm"><span className="block font-semibold">You</span><span className="block truncate text-xs text-white/60">{running ? "in progress" : "paused"}</span></span>
          </li>
          {partners.map((p) => (
            <li key={p.id} className="flex items-center gap-2 rounded-2xl bg-white/10 p-2.5">
              <span className="relative"><Avatar user={p} size={36} />
                <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[#14201b] bg-[#63c98f]" /></span>
              <span className="min-w-0 text-sm"><span className="block font-semibold">{p.name}</span>
                <span className="block truncate text-xs text-white/60">{p.name} {statuses[p.id] ?? "is here"}</span></span>
            </li>
          ))}
        </ul>

        {/* Feed */}
        <div className="mt-4 min-h-24 flex-1 space-y-2 overflow-y-auto" aria-live="polite">
          {feed.map((f) => (
            <p key={f.id} className={cn("animate-pop w-fit max-w-[85%] rounded-2xl px-3 py-2 text-sm",
              f.who === "me" ? "ml-auto bg-[#5cc6a5] text-[#0c1a15]" : f.who === "system" ? "mx-auto bg-transparent text-center text-xs text-white/60" : "bg-white/10")}>
              {typeof f.who === "object" && <span className="mr-1 font-semibold">{f.who.name}:</span>}
              {f.text}
            </p>
          ))}
        </div>

        {/* Quick actions */}
        <div className="mt-4 flex justify-center gap-2">
          <button onClick={() => push("me", "Checking in: still going! ✅")} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-sm font-medium hover:bg-white/20"><Hand className="size-4" aria-hidden />Check in</button>
          <button onClick={() => push("me", CHEERS[Math.floor(Math.random() * CHEERS.length)])} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-sm font-medium hover:bg-white/20"><Heart className="size-4" aria-hidden />Cheer</button>
        </div>

        {/* Controls */}
        <div className="mt-5 flex items-center justify-center gap-3">
          <button onClick={() => setMic(!mic)} aria-pressed={mic} aria-label={mic ? "Mute microphone" : "Unmute microphone"} className={cn("flex size-12 items-center justify-center rounded-full", mic ? "bg-white text-[#14201b]" : "bg-white/10")}>
            {mic ? <Mic className="size-5" /> : <MicOff className="size-5" />}
          </button>
          <button onClick={() => setCam(!cam)} aria-pressed={cam} aria-label={cam ? "Turn camera off" : "Turn camera on"} className={cn("flex size-12 items-center justify-center rounded-full", cam ? "bg-white text-[#14201b]" : "bg-white/10")}>
            {cam ? <Camera className="size-5" /> : <CameraOff className="size-5" />}
          </button>
          <button onClick={() => setRunning(!running)} aria-label={running ? "Pause" : "Resume"} className="flex size-14 items-center justify-center rounded-full bg-[#5cc6a5] text-[#0c1a15]">
            {running ? <Pause className="size-6 fill-current" /> : <Play className="size-6 fill-current" />}
          </button>
          <button onClick={finish} aria-label="Finish session" className="flex h-12 items-center gap-2 rounded-full bg-[#ff8a70] px-4 font-semibold text-[#2a120c]">
            <Square className="size-4 fill-current" aria-hidden /> Finish
          </button>
        </div>
      </div>
    </div>
  );
}
